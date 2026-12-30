import {
  Alert,
  AlertIcon,
  Box,
  Button,
  FormControl,
  FormLabel,
  Heading,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Text,
  VStack,
} from "@chakra-ui/react";
import { Activity, ArrowRight, Eye, EyeOff, Lock, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import logo from "../../../../assets/logo.jpg";
import { AuthLayoutShell, AuthSuccessScreen } from "../components/AuthLayoutShell";
import { AuthOtpInput } from "../components/AuthOtpInput";
import { useAdminResetPassword } from "../hooks/useAdminResetPassword";

const MotionVStack = motion(VStack);
const MotionText = motion(Text);

export default function AdminResetPassword() {
  const {
    navigate,
    password, setPassword, confirmPassword, setConfirmPassword,
    showPass, setShowPass, loading, error, setError, success,
    otp, setOtp, mfaStep, email, isInvite,
    handleUpdatePassword, handleVerifyOtp, handleResendOtp,
  } = useAdminResetPassword();

  if (success) {
    return (
      <AuthSuccessScreen
        title={isInvite ? "Setup Complete" : "Password Reset Successful"}
        subtitle="Redirecting to Sign In..."
      />
    );
  }

  return (
    <AuthLayoutShell
      heading={
        <>
          Drug Safety <br />
          {isInvite ? "Set Up Account" : "Secure Your Account"}
        </>
      }
      subheading={
        isInvite
          ? "Create a secure password to activate your Clin Solutions L.L.C. administrator account."
          : "Regain access to the Clin Solutions L.L.C. Drug Safety Reporting Portal with a strong new password."
      }
      features={[
        { icon: Shield, label: "Advanced security protocols" },
        { icon: Lock, label: "Encrypted credential update" },
        { icon: Activity, label: "System access verified" },
      ]}
    >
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
          {mfaStep === "reset" ? (
            <MotionVStack
              key="reset-form"
              spacing={7}
              align="stretch"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              as="form"
              onSubmit={handleUpdatePassword}
            >
              <VStack align="start" spacing={2}>
                <Heading size="lg" color="white" fontWeight="800" letterSpacing="-0.5px">
                  {isInvite ? "Create Password" : "Reset Password"}
                </Heading>
                <Text color="#64748b" fontSize="sm">Enter a strong password to continue</Text>
              </VStack>

              {error && (
                <Alert status="error" borderRadius="16px" bg="#1e0a0a" color="#f87171" border="1px solid" borderColor="#7f1d1d" py={3}>
                  <AlertIcon color="#ef4444" />
                  <Text fontSize="sm" fontWeight="500">{error}</Text>
                </Alert>
              )}

              <VStack spacing={5} align="stretch">
                <FormControl>
                  <FormLabel color="#64748b" fontSize="11px" fontWeight="700" letterSpacing="0.08em" textTransform="uppercase" mb={2}>NEW PASSWORD</FormLabel>
                  <InputGroup size="lg">
                    <InputLeftElement pointerEvents="none"><Lock size={16} color="#475569" /></InputLeftElement>
                    <Input
                      autoComplete="new-password" type={showPass ? "text" : "password"} value={password}
                      onChange={(e) => { setPassword(e.target.value); setError(""); }}
                      bg="rgba(30, 41, 59, 0.5)" border="1px solid" borderColor="whiteAlpha.100"
                      _focus={{ borderColor: "#CE0037", boxShadow: "0 0 0 2px rgba(206, 0, 55, 0.2)" }}
                      _hover={{ borderColor: "whiteAlpha.300" }} color="white" borderRadius="16px" fontSize="16px" h="52px" px={12} placeholder="••••••••"
                    />
                    <InputRightElement>
                      <IconButton aria-label="toggle password" size="sm" variant="ghost" color="whiteAlpha.400" _hover={{ color: "white", bg: "transparent" }} icon={showPass ? <EyeOff size={16} /> : <Eye size={16} />} onClick={() => setShowPass(!showPass)} />
                    </InputRightElement>
                  </InputGroup>
                </FormControl>

                <FormControl>
                  <FormLabel color="#64748b" fontSize="11px" fontWeight="700" letterSpacing="0.08em" textTransform="uppercase" mb={2}>CONFIRM PASSWORD</FormLabel>
                  <InputGroup size="lg">
                    <InputLeftElement pointerEvents="none"><Lock size={16} color="#475569" /></InputLeftElement>
                    <Input
                      autoComplete="new-password" type={showPass ? "text" : "password"} value={confirmPassword}
                      onChange={(e) => { setConfirmPassword(e.target.value); setError(""); }}
                      bg="rgba(30, 41, 59, 0.5)" border="1px solid" borderColor="whiteAlpha.100"
                      _focus={{ borderColor: "#CE0037", boxShadow: "0 0 0 2px rgba(206, 0, 55, 0.2)" }}
                      _hover={{ borderColor: "whiteAlpha.300" }} color="white" borderRadius="16px" fontSize="16px" h="52px" px={12} placeholder="••••••••"
                    />
                  </InputGroup>
                </FormControl>

                <Button
                  size="lg" type="submit" h="56px" bg="#CE0037" color="white" borderRadius="16px"
                  _hover={{ bg: "#a1002b", transform: "translateY(-1px)", boxShadow: "0 10px 20px -5px rgba(206, 0, 55, 0.4)" }}
                  _active={{ bg: "#73001e", transform: "translateY(0)" }} isLoading={loading} rightIcon={<ArrowRight size={18} />}
                  fontWeight="700" transition="all 0.2s cubic-bezier(0.16, 1, 0.3, 1)"
                >
                  Continue
                </Button>
              </VStack>
            </MotionVStack>
          ) : (
            <MotionVStack key="otp-form" spacing={10} align="stretch" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <VStack align="start" spacing={4}>
                <Box bg="white" p={2.5} borderRadius="14px" border="1px solid whiteAlpha.200" boxShadow="sm">
                  <Image src={logo} h={6} w="auto" alt="Clin Solutions L.L.C. Logo" />
                </Box>
                <VStack align="start" spacing={1}>
                  <Heading size="lg" color="white" fontWeight="800" letterSpacing="-0.5px">Verify Identity</Heading>
                  <MotionText color="#64748b" fontSize="sm">
                    Enter the 8-digit code sent to<br />
                    <Text as="span" color="whiteAlpha.800" fontWeight="700">{email}</Text>
                  </MotionText>
                </VStack>
              </VStack>

              {error && (
                <Alert status="error" borderRadius="16px" bg="#1e0a0a" color="#f87171" border="1px solid" borderColor="#7f1d1d">
                  <AlertIcon color="#ef4444" />
                  <Text fontSize="sm" fontWeight="500">{error}</Text>
                </Alert>
              )}

              <AuthOtpInput otp={otp} setOtp={setOtp} onComplete={handleVerifyOtp} isLoading={loading} clearError={() => setError("")} />

              <VStack spacing={3}>
                <Text fontSize="xs" color="#64748b" fontWeight="600">
                  Didn&apos;t receive a code?{" "}
                  <Text as="span" color="#CE0037" cursor="pointer" onClick={handleResendOtp} fontWeight="800" _hover={{ textDecoration: "underline" }}>Resend</Text>
                </Text>
              </VStack>
            </MotionVStack>
          )}
        </AnimatePresence>

        <Button
          variant="ghost" size="sm" color="#64748b" _hover={{ color: "white", bg: "whiteAlpha.100" }}
          onClick={() => navigate("/admin/login")} fontSize="12px"
          leftIcon={<ArrowRight size={14} style={{ transform: "rotate(180deg)" }} />}
        >
          Back to login
        </Button>
      </VStack>
    </AuthLayoutShell>
  );
}
