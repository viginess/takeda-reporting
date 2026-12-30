import { useRef } from "react";
import { Box, HStack, Input } from "@chakra-ui/react";
import { motion } from "framer-motion";

const MotionBox = motion(Box);

interface AuthOtpInputProps {
  otp: string[];
  setOtp: (otp: string[]) => void;
  onComplete: (code: string) => void;
  isLoading: boolean;
  clearError: () => void;
}

export function AuthOtpInput({ otp, setOtp, onComplete, isLoading, clearError }: AuthOtpInputProps) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (v: string, i: number) => {
    if (!/^\d*$/.test(v)) return;
    const newOtp = [...otp];
    newOtp[i] = v.slice(-1);
    setOtp(newOtp);
    clearError();

    if (v && i < 7) {
      inputs.current[i + 1]?.focus();
    }
    const combined = newOtp.join("");
    if (combined.length === 8) {
      onComplete(combined);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  };

  return (
    <HStack spacing={{ base: 1, sm: 2 }} justify="center">
      {otp.map((digit, i) => (
        <MotionBox
          key={i}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 30, delay: i * 0.05 }}
        >
          <Input
            ref={(el) => { inputs.current[i] = el; }}
            id={`otp-${i}`}
            w={{ base: "26px", xs: "30px", sm: "36px", md: "48px" }}
            h={{ base: "38px", xs: "42px", sm: "48px", md: "60px" }}
            flexShrink={0}
            minW="0"
            p={0}
            textAlign="center"
            fontSize={{ base: "lg", sm: "xl", md: "2xl" }}
            fontWeight="800"
            fontFamily="monospace"
            value={digit}
            onChange={(e) => handleChange(e.target.value, i)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            bg={digit ? "rgba(206, 0, 55, 0.05)" : "rgba(255, 255, 255, 0.03)"}
            border="2px solid"
            borderColor={digit ? "#CE0037" : "whiteAlpha.200"}
            borderRadius="14px"
            _focus={{ borderColor: "#CE0037", boxShadow: "0 0 0 1px #CE0037" }}
            color={digit ? "#CE0037" : "white"}
            isDisabled={isLoading}
            transition="all 0.2s"
          />
        </MotionBox>
      ))}
    </HStack>
  );
}
