import {
  Alert, AlertIcon, Box, Button, FormControl, FormLabel, Heading, HStack,
  IconButton, Image, Input, InputGroup, InputLeftElement, InputRightElement, Text, VStack
} from "@chakra-ui/react";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { motion } from "framer-motion";
import logo from "../../../../assets/logo.jpg";
import { AuthOtpInput } from "./AuthOtpInput";

const MotionBox = motion(Box);
const MotionVStack = motion(VStack);
const MotionHeading = motion(Heading);

interface LoginFormStepProps {
  authMode: "login" | "register";
  setAuthMode: (m: "login" | "register") => void;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  showPass: boolean;
  setShowPass: (v: boolean) => void;
  loading: boolean;
  error: string;
  onSubmit: () => void;
  onForgot: () => void;
}

export function LoginFormStep({
  authMode, setAuthMode, email, setEmail, password, setPassword,
  showPass, setShowPass, loading, error, onSubmit, onForgot,
}: LoginFormStepProps) {
  return (
    <MotionVStack
      key="login"
      spacing={7}
      align="stretch"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <VStack align="start" spacing={2}>
        <MotionHeading size="lg" color="white" fontWeight="800" letterSpacing="-0.5px">
          {authMode === "login" ? "Admin Sign In" : "Register Account"}
        </MotionHeading>
        <Text color="#64748b" fontSize="sm">
          {authMode === "login" ? "Authorized Clin Solutions L.L.C. administrators only" : "Create your secure administrator credentials"}
        </Text>
      </VStack>

      {error && (
        <MotionBox initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Alert status="error" borderRadius="16px" bg="#1e0a0a" color="#f87171" border="1px solid" borderColor="#7f1d1d" py={3}>
            <AlertIcon color="#ef4444" />
            <Text fontSize="sm" fontWeight="500">{error}</Text>
          </Alert>
        </MotionBox>
      )}

      <VStack spacing={5} align="stretch" as="form" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
        <FormControl>
          <FormLabel color="#64748b" fontSize="11px" fontWeight="700" letterSpacing="0.08em" textTransform="uppercase" mb={2}>EMAIL ADDRESS</FormLabel>
          <InputGroup size="lg">
            <InputLeftElement pointerEvents="none"><Mail size={16} color="#475569" /></InputLeftElement>
            <Input
              value={email} onChange={(e) => setEmail(e.target.value)} bg="#1e293b" border="1px solid" borderColor="whiteAlpha.200"
              _hover={{ borderColor: "whiteAlpha.400" }} _focus={{ borderColor: "#CE0037", boxShadow: "0 0 0 1px #CE0037" }}
              color="white" fontSize="14px" borderRadius="14px" placeholder="yourname@clinsol.com" _placeholder={{ color: "whiteAlpha.200" }}
            />
          </InputGroup>
        </FormControl>

        <FormControl>
          <FormLabel color="#64748b" fontSize="11px" fontWeight="700" letterSpacing="0.08em" textTransform="uppercase" mb={2}>PASSWORD</FormLabel>
          <InputGroup size="lg" transition="all 0.2s">
            <InputLeftElement pointerEvents="none"><Lock size={16} color="#475569" /></InputLeftElement>
            <Input
              type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
              bg="#1e293b" border="1px solid" borderColor="whiteAlpha.200" _hover={{ borderColor: "whiteAlpha.400" }}
              _focus={{ borderColor: "#CE0037", boxShadow: "0 0 0 1px #CE0037" }} color="white" fontSize="14px" borderRadius="14px"
              placeholder="••••••••" _placeholder={{ color: "whiteAlpha.200" }}
            />
            <InputRightElement>
              <IconButton
                aria-label="toggle password" size="sm" variant="ghost" color="whiteAlpha.400"
                _hover={{ color: "white", bg: "transparent" }} icon={showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                onClick={() => setShowPass(!showPass)}
              />
            </InputRightElement>
          </InputGroup>
        </FormControl>

        <HStack justify="end">
          <Text fontSize="xs" color="#CE0037" cursor="pointer" fontWeight="700" _hover={{ color: "#ef4444" }} onClick={onForgot}>
            Forgot password?
          </Text>
        </HStack>

        <Button
          size="lg" type="submit" h="56px" bg="#CE0037" color="white" borderRadius="16px"
          _hover={{ bg: "#a1002b", transform: "translateY(-1px)", boxShadow: "0 10px 20px -5px rgba(206, 0, 55, 0.4)" }}
          _active={{ bg: "#73001e", transform: "translateY(0)" }} isLoading={loading} rightIcon={<ArrowRight size={18} />}
          fontWeight="700" fontSize="15px" transition="all 0.2s cubic-bezier(0.16, 1, 0.3, 1)"
        >
          {authMode === "login" ? "Sign In to Admin Panel" : "Create Admin Account"}
        </Button>
      </VStack>

      <Text fontSize="13px" color="#64748b" textAlign="center" fontWeight="500">
        {authMode === "login" ? "Need an administrator account?" : "Already have an account?"}{" "}
        <Text as="span" color="#CE0037" cursor="pointer" fontWeight="800" _hover={{ textDecoration: "underline" }} onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}>
          {authMode === "login" ? "Register here" : "Sign In"}
        </Text>
      </Text>
    </MotionVStack>
  );
}

export function TwoFactorStep({
  email, otp, setOtp, error, clearError, loading, onVerify, onResend, onBack,
}: {
  email: string; otp: string[]; setOtp: (o: string[]) => void; error: string; clearError: () => void;
  loading: boolean; onVerify: (code?: string) => void; onResend: () => void; onBack: () => void;
}) {
  return (
    <MotionVStack key="2fa" spacing={10} align="stretch" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.4, ease: "easeOut" }}>
      <VStack align="start" spacing={4}>
        <MotionBox bg="white" p={2.5} borderRadius="14px" border="1px solid whiteAlpha.200" boxShadow="sm" initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
          <Image src={logo} h={6} w="auto" alt="Clin Solutions L.L.C. Logo" />
        </MotionBox>
        <VStack align="start" spacing={1}>
          <Heading size="lg" color="white" fontWeight="800" letterSpacing="-0.5px">Verify Identity</Heading>
          <Text color="#64748b" fontSize="sm" lineHeight="1.6">
            Enter the 8-digit code sent to<br />
            <Text as="span" color="whiteAlpha.800" fontWeight="700">{email}</Text>
          </Text>
        </VStack>
      </VStack>

      {error && (
        <Alert status="error" borderRadius="16px" bg="#1e0a0a" color="#f87171" border="1px solid" borderColor="#7f1d1d">
          <AlertIcon color="#ef4444" />
          <Text fontSize="sm" fontWeight="500">{error}</Text>
        </Alert>
      )}

      <AuthOtpInput otp={otp} setOtp={setOtp} onComplete={(code) => onVerify(code)} isLoading={loading} clearError={clearError} />

      <VStack spacing={5}>
        <Button w="100%" size="lg" h="56px" bg="#CE0037" color="white" borderRadius="16px" _hover={{ bg: "#a1002b", boxShadow: "0 10px 20px -5px rgba(206, 0, 55, 0.4)" }} onClick={() => onVerify()} isLoading={loading} fontWeight="700">
          Verify & Login
        </Button>
        <VStack spacing={3}>
          <Text fontSize="xs" color="#64748b" fontWeight="600">
            Didn&apos;t receive a code?{" "}
            <Text as="span" color="#CE0037" cursor="pointer" onClick={onResend} fontWeight="800" _hover={{ textDecoration: "underline" }}>Resend</Text>
          </Text>
          <Button variant="ghost" size="sm" color="#64748b" _hover={{ color: "white", bg: "whiteAlpha.100" }} onClick={onBack} isDisabled={loading} fontSize="12px" leftIcon={<ArrowRight size={14} style={{ transform: "rotate(180deg)" }} />}>
            Back to sign in
          </Button>
        </VStack>
      </VStack>
    </MotionVStack>
  );
}

export function ForgotPasswordStep({
  email, setEmail, error, loading, onSubmit, onBack,
}: {
  email: string; setEmail: (v: string) => void; error: string; loading: boolean; onSubmit: () => void; onBack: () => void;
}) {
  return (
    <MotionVStack key="forgot" spacing={8} align="stretch" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.4, ease: "easeOut" }}>
      <VStack align="start" spacing={4}>
        <Box bg="rgba(206, 0, 55, 0.1)" p={3} borderRadius="16px"><Mail size={28} color="#CE0037" /></Box>
        <VStack align="start" spacing={1}>
          <Heading size="lg" color="white" fontWeight="800" letterSpacing="-0.5px">Forgot Password?</Heading>
          <Text color="#64748b" fontSize="sm">Enter your email to receive a recovery link.</Text>
        </VStack>
      </VStack>

      {error && (
        <Alert status="error" borderRadius="16px" bg="#1e0a0a" color="#f87171" border="1px solid" borderColor="#7f1d1d">
          <AlertIcon color="#ef4444" />
          <Text fontSize="sm" fontWeight="500">{error}</Text>
        </Alert>
      )}

      <FormControl>
        <FormLabel color="#64748b" fontSize="11px" fontWeight="700" letterSpacing="0.08em" textTransform="uppercase" mb={2}>EMAIL ADDRESS</FormLabel>
        <InputGroup size="lg">
          <InputLeftElement pointerEvents="none"><Mail size={16} color="#475569" /></InputLeftElement>
          <Input value={email} onChange={(e) => setEmail(e.target.value)} bg="#1e293b" border="1px solid" borderColor="whiteAlpha.200" _focus={{ borderColor: "#CE0037", boxShadow: "0 0 0 1px #CE0037" }} color="white" borderRadius="14px" fontSize="14px" placeholder="yourname@clinsol.com" />
        </InputGroup>
      </FormControl>

      <Button size="lg" h="56px" bg="#CE0037" color="white" borderRadius="16px" _hover={{ bg: "#a1002b", boxShadow: "0 10px 20px -5px rgba(206, 0, 55, 0.4)" }} onClick={onSubmit} isLoading={loading} fontWeight="700">
        Send Reset Link
      </Button>

      <Button variant="ghost" size="sm" color="#64748b" _hover={{ color: "white", bg: "whiteAlpha.100" }} onClick={onBack} isDisabled={loading} fontSize="12px" leftIcon={<ArrowRight size={14} style={{ transform: "rotate(180deg)" }} />}>
        Back to sign in
      </Button>
    </MotionVStack>
  );
}
