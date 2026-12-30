import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@chakra-ui/react";
import { supabase } from "../../../../utils/config/supabaseClient";
import { trpc } from "../../../../utils/config/trpc";

export function useAdminResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", "", "", ""]);
  const [mfaStep, setMfaStep] = useState<"reset" | "2fa">("reset");
  const [email, setEmail] = useState("");
  const [isInvite, setIsInvite] = useState(false);

  const navigate = useNavigate();
  const toast = useToast();
  const { data: authPolicy } = trpc.public.getAuthPolicy.useQuery();
  const syncPasswordChange = trpc.admin.syncPasswordChange.useMutation();

  useEffect(() => {
    const checkSession = async () => {
      const { error } = await supabase.auth.exchangeCodeForSession(window.location.href);
      if (error) {
        setError("Invalid or expired reset link.");
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setError("Invalid or expired link. Please request a new one.");
      } else {
        setEmail(session.user.email || "");
      }

      if (window.location.hash.includes("type=invite")) {
        setIsInvite(true);
      }
    };
    checkSession();
  }, []);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => navigate("/admin/login"), 2000);
      return () => clearTimeout(timer);
    }
  }, [success, navigate]);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) { setError("Please enter a new password."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }

    setLoading(true);
    setError("");
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;

      const isMfaRequired = authPolicy?.isMfaRequired !== false;
      if (isMfaRequired) {
        const { error: otpError } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
        if (otpError) throw otpError;
        setMfaStep("2fa");
        toast({
          title: "MFA Verification Required",
          description: "A verification code has been sent to your email to confirm this password change.",
          status: "info",
        });
      } else {
        await syncPasswordChange.mutateAsync();
        setSuccess(true);
        toast({
          title: isInvite ? "Account Set Up" : "Password Updated",
          description: isInvite ? "Your administrator account is ready. Redirecting..." : "Your password has been reset successfully. Redirecting...",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      }
    } catch (err: any) {
      setError(err.message || "Failed to update password.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (code: string) => {
    if (code.length < 8) { setError("Please enter the complete 8-digit code."); return; }
    setLoading(true);
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
      if (verifyError) throw verifyError;
      await syncPasswordChange.mutateAsync();
      setSuccess(true);
      toast({ title: "Verified", description: "Password reset finalized successfully.", status: "success" });
    } catch (err: any) {
      setError(err.message || "Invalid code. Please try again.");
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

  return {
    navigate,
    password, setPassword, confirmPassword, setConfirmPassword,
    showPass, setShowPass, loading, error, setError, success,
    otp, setOtp, mfaStep, email, isInvite,
    handleUpdatePassword, handleVerifyOtp, handleResendOtp,
  };
}
