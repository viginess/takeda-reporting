import { Box, Heading, Image, Text } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import logo from "../../assets/logo.jpg";

export function WelcomeBrandingPanel({ isRTLValue }: { isRTLValue: boolean }) {
  const { t } = useTranslation();

  return (
    <Box
      flex={{ base: "1", md: "0 0 300px" }}
      p={{ base: 6, md: 8 }}
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      color="white"
      bgGradient="linear(to-br, #CE0037, #E31C5F)"
      position="relative"
      _before={{
        content: '""',
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        bgImage: "radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%)",
      }}
    >
      <Box
        w={{ base: "80px", md: "120px" }}
        h={{ base: "80px", md: "120px" }}
        bg="white"
        borderRadius="full"
        display="flex"
        alignItems="center"
        justifyContent="center"
        mb={{ base: 4, md: 6 }}
        boxShadow="0 10px 30px rgba(0,0,0,0.2)"
        position="relative"
        zIndex={1}
      >
        <Image src={logo} alt="Clin Solutions L.L.C." h={{ base: "40px", md: "60px" }} w="auto" objectFit="contain" />
      </Box>
      <Heading
        as="h2"
        size={{ base: "lg", md: "xl" }}
        mb={4}
        textAlign={isRTLValue ? "right" : "center"}
        fontWeight="700"
        position="relative"
        zIndex={1}
      >
        {t("welcome.welcomeHeading", "Welcome")}
      </Heading>
      <Text
        fontSize={{ base: "xs", md: "sm" }}
        textAlign={isRTLValue ? "right" : "center"}
        opacity={0.95}
        fontWeight="400"
        lineHeight="tall"
        position="relative"
        zIndex={1}
      >
        {t("welcome.subtitle")}
      </Text>
    </Box>
  );
}
