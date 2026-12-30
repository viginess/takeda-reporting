import type { ReactNode } from "react";
import { Box, Flex, Heading, HStack, Image, Text, VStack } from "@chakra-ui/react";
import { Activity, CheckCircle, Lock, Shield } from "lucide-react";
import { motion } from "framer-motion";
import logo from "../../../../assets/logo.jpg";

const MotionBox = motion(Box);
const MotionFlex = motion(Flex);
const MotionVStack = motion(VStack);
const MotionHeading = motion(Heading);
const MotionText = motion(Text);
const MotionHStack = motion(HStack);

export function AuthSuccessScreen({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <MotionFlex
      minH="100vh"
      align="center"
      justify="center"
      bg="#0f172a"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      <MotionVStack
        spacing={6}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      >
        <MotionBox
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 400, damping: 20 }}
          w="80px"
          h="80px"
          borderRadius="50%"
          bg="#CE0037"
          display="flex"
          alignItems="center"
          justifyContent="center"
          boxShadow="0 10px 25px -5px rgba(206, 0, 55, 0.4)"
        >
          <CheckCircle size={40} color="white" />
        </MotionBox>
        <MotionHeading color="white" size="lg" fontWeight="800">{title}</MotionHeading>
        <MotionText color="gray.400" fontSize="md">{subtitle}</MotionText>
      </MotionVStack>
    </MotionFlex>
  );
}

export function AuthLayoutShell({
  heading = (
    <>
      Drug Safety <br />
      Reporting Portal
    </>
  ),
  subheading = "Restricted to authorized Clin Solutions L.L.C. administrators only. Manage reports and protect patient safety globally.",
  features = [
    { icon: Shield, label: "Admin-only access enforced" },
    { icon: Lock, label: "Encrypted & audit-logged session" },
    { icon: Activity, label: "Pharmacovigilance compliant" },
  ],
  children,
}: {
  heading?: ReactNode;
  subheading?: ReactNode;
  features?: Array<{ icon: any; label: string }>;
  children: ReactNode;
}) {
  return (
    <Flex minH="100vh" bg="#0f172a" overflow="hidden" position="relative" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <Box position="absolute" inset={0} pointerEvents="none" zIndex={0}>
        <Box position="absolute" top="-10%" right="-5%" w="50%" h="50%" bgGradient="radial(#CE003715, transparent)" filter="blur(100px)" />
        <Box position="absolute" bottom="-10%" left="-5%" w="40%" h="40%" bgGradient="radial(#CE003708, transparent)" filter="blur(80px)" />
        <Box position="absolute" inset={0} opacity={0.1}>
          {Array.from({ length: 120 }).map((_, i) => (
            <Box
              key={i}
              position="absolute"
              left={`${(i % 15) * 6.6 + 1}%`}
              top={`${Math.floor(i / 15) * 12 + 2}%`}
              w="2px"
              h="2px"
              borderRadius="50%"
              bg="white"
            />
          ))}
        </Box>
      </Box>

      <MotionFlex
        w={{ base: "0%", lg: "44%" }}
        display={{ base: "none", lg: "flex" }}
        direction="column"
        justify="space-between"
        p={16}
        bgGradient="linear(to-br, #CE0037, #800022)"
        color="white"
        initial={{ x: -60, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        position="relative"
        zIndex={1}
      >
        <Box position="absolute" inset={0} overflow="hidden" pointerEvents="none" opacity={0.5}>
          <Box position="absolute" top="-100px" right="-100px" w="400px" h="400px" borderRadius="50%" border="1px solid rgba(255,255,255,0.1)" />
          <Box position="absolute" bottom="-80px" left="-80px" w="300px" h="300px" borderRadius="50%" border="1px solid rgba(255,255,255,0.05)" />
        </Box>

        <VStack align="start" spacing={14} position="relative">
          <HStack spacing={4}>
            <MotionBox
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              bg="white"
              p={3}
              borderRadius="16px"
              boxShadow="0 10px 20px -5px rgba(0, 0, 0, 0.2)"
              border="1px solid whiteAlpha.300"
            >
              <Image src={logo} h="60px" w="auto" alt="Clin Solutions L.L.C. Logo" objectFit="contain" />
            </MotionBox>
            <VStack align="start" spacing={0}>
              <Text fontWeight="800" letterSpacing="-0.5px" fontSize="xl" lineHeight="1">CLIN SOLUTIONS L.L.C.</Text>
              <Text fontSize="10px" color="whiteAlpha.700" fontWeight="600" letterSpacing="0.1em" textTransform="uppercase">Pharmaceutical</Text>
            </VStack>
          </HStack>

          <VStack align="start" spacing={6}>
            <MotionHeading size="2xl" lineHeight="1.1" letterSpacing="-1px">
              {heading}
            </MotionHeading>
            <MotionText fontSize="lg" color="whiteAlpha.800" maxW="380px" lineHeight="1.6">
              {subheading}
            </MotionText>
          </VStack>
        </VStack>

        <VStack align="start" spacing={4} position="relative">
          {features.map(({ icon: Icon, label }, i) => (
            <MotionHStack key={label} spacing={3} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.1, type: "spring", stiffness: 200, damping: 25 }}>
              <Box w="32px" h="32px" borderRadius="10px" bg="whiteAlpha.100" display="flex" alignItems="center" justifyContent="center">
                <Icon size={14} color="rgba(255,255,255,0.9)" />
              </Box>
              <Text fontSize="13px" color="whiteAlpha.800" fontWeight="500">{label}</Text>
            </MotionHStack>
          ))}
        </VStack>
      </MotionFlex>

      <Flex flex="1" align="center" justify="center" p={{ base: 4, md: 8 }} zIndex={1}>
        <MotionBox
          w="100%"
          maxW="420px"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        >
          {children}
        </MotionBox>
      </Flex>
    </Flex>
  );
}
