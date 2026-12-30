import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@chakra-ui/react";
import { supabase } from "../../../../utils/config/supabaseClient";
import { trpc } from "../../../../utils/config/trpc";

export function useAdminLogin() {
  const navigate = useNavigate();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [step, setStep] = useState<"login" | "2fa" | "forgot">("login");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [otp, setOtp] = useState(["", "", "", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const syncAdmin = trpc.admin.syncProfile.useMutation();
  const { data: authPolicy } = trpc.public.getAuthPolicy.useQuery();
  const recordFailure = trpc.public.recordLoginFailure.useMutation();
  const utils = trpc.useUtils();

  const MAX_ATTEMPTS = authPolicy?.maxLoginAttempts || 5;

  useEffect(() => {
    setError("");
  }, [authMode, step]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => navigate("/admin"), 500);
      return () => clearTimeout(timer);
    }
  }, [success, navigate]);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    if (attempts >= MAX_ATTEMPTS) {
      setError("Account locked. Contact your system administrator.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const lockStatus = await utils.public.checkLockout.fetch({ email });
      if (lockStatus?.locked) {
        setError("Account locked. Please contact system administrator.");
        setLoading(false);
        return;
      }

      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;

      const mfaCheck = await utils.public.checkMfaRequirement.fetch({ email });
      if (!mfaCheck.isMfaRequired) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) await syncAdmin.mutateAsync({ id: user.id, email: user.email! });
        setSuccess(true);
        return;
      }

      await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      setStep("2fa");
      toast({
        title: "Security Code Sent",
        description: "A secure verification code has been sent to your email.",
        status: "info",
        duration: 5000,
        isClosable: true,
      });
    } catch (err: any) {
      await recordFailure.mutateAsync({ email });
      setAttempts((prev) => prev + 1);
      setError(err.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!email || !password) { setError("Please fill in all fields."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters long."); return; }
    if (!/[0-9]/.test(password)) { setError("Password must contain at least one number."); return; }

    setLoading(true);
    setError("");
    try {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      setStep("2fa");
      toast({ title: "Registration Successful", description: "A verification code has been sent to your email.", status: "success" });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (codeOverride?: string) => {
    const code = codeOverride || otp.join("");
    if (code.length < 8) { setError("Please enter the complete 8-digit code."); return; }

    setLoading(true);
    setError("");
    try {
      const { error: otpError } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: authMode === "register" ? "signup" : "email",
      });
      if (otpError) throw new Error(otpError.message || "Invalid or expired verification code.");

      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Verification successful, but failed to retrieve user data.");

      try {
        await syncAdmin.mutateAsync({ id: user.id, email: user.email! });
      } catch (syncErr: any) {
        if (syncErr.message?.includes("token signature") || syncErr.data?.httpStatus === 401) {
          throw new Error("Authentication successful, but server configuration is incorrect (JWT Secret mismatch). Please contact your administrator.");
        }
        throw new Error("Verification successful, but failed to sync your profile with the backend server.");
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during verification.");
      if (!err.message?.includes("server configuration") && !err.message?.includes("sync")) {
        setOtp(["", "", "", "", "", "", "", ""]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!email) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      if (error) throw error;
      toast({ title: "Code Resent", description: "A new verification code has been sent to your email.", status: "success", duration: 3000, isClosable: true });
    } catch (err: any) {
      setError(err.message || "Failed to resend code.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) { setError("Please enter your email address first."); return; }
    setLoading(true);
    setError("");
    try {
      await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/admin/reset-password` });
      toast({ title: "Reset Link Sent", description: "A password reset link has been sent to your email.", status: "success" });
      setStep("login");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    email, setEmail, password, setPassword, showPass, setShowPass,
    step, setStep, authMode, setAuthMode, otp, setOtp,
    loading, error, setError, success,
    handleLogin, handleRegister, handleVerify, handleResendOtp, handleForgotPassword,
  };
}
