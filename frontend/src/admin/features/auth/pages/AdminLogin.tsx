import { Box, Image, Text, VStack } from "@chakra-ui/react";
import { AnimatePresence } from "framer-motion";
import logo from "../../../../assets/logo.jpg";
import { AuthLayoutShell, AuthSuccessScreen } from "../components/AuthLayoutShell";
import { ForgotPasswordStep, LoginFormStep, TwoFactorStep } from "../components/AdminLoginSteps";
import { useAdminLogin } from "../hooks/useAdminLogin";

export default function AdminLogin() {
  const {
    email, setEmail, password, setPassword, showPass, setShowPass,
    step, setStep, authMode, setAuthMode, otp, setOtp,
    loading, error, setError, success,
    handleLogin, handleRegister, handleVerify, handleResendOtp, handleForgotPassword,
  } = useAdminLogin();

  if (success) {
    return <AuthSuccessScreen title="Access Granted" subtitle="Redirecting to Admin Dashboard..." />;
  }

  return (
    <AuthLayoutShell>
      <VStack
        spacing={{ base: 6, md: 8 }}
        align="stretch"
        bg="rgba(15, 23, 42, 0.4)"
        p={{ base: 5, sm: 8, md: 10 }}
        borderRadius="32px"
        border="1px solid"
        borderColor="whiteAlpha.100"
        backdropFilter="blur(24px)"
        boxShadow="0 25px 50px -12px rgba(0, 0, 0, 0.5)"
      >
        <VStack spacing={3} align="center" mb={4} display={{ base: "flex", lg: "none" }}>
          <Box bg="white" p={2.5} borderRadius="14px" border="1px solid whiteAlpha.200" boxShadow="sm">
            <Image src={logo} h="40px" w="auto" alt="Clin Solutions L.L.C. Logo" objectFit="contain" />
          </Box>
          <VStack spacing={0}>
            <Text fontWeight="800" color="white" fontSize="lg" lineHeight="1">CLIN SOLUTIONS L.L.C.</Text>
            <Text fontSize="9px" color="whiteAlpha.600" fontWeight="600" letterSpacing="0.1em" textTransform="uppercase">Pharmaceutical</Text>
          </VStack>
        </VStack>

        <AnimatePresence exitBeforeEnter>
          {step === "login" && (
            <LoginFormStep
              authMode={authMode}
              setAuthMode={setAuthMode}
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              showPass={showPass}
              setShowPass={setShowPass}
              loading={loading}
              error={error}
              onSubmit={() => (authMode === "login" ? handleLogin() : handleRegister())}
              onForgot={() => setStep("forgot")}
            />
          )}

          {step === "2fa" && (
            <TwoFactorStep
              email={email}
              otp={otp}
              setOtp={setOtp}
              error={error}
              clearError={() => setError("")}
              loading={loading}
              onVerify={(code) => handleVerify(code)}
              onResend={handleResendOtp}
              onBack={() => setStep("login")}
            />
          )}

          {step === "forgot" && (
            <ForgotPasswordStep
              email={email}
              setEmail={setEmail}
              error={error}
              loading={loading}
              onSubmit={handleForgotPassword}
              onBack={() => setStep("login")}
            />
          )}
        </AnimatePresence>
      </VStack>
    </AuthLayoutShell>
  );
}
