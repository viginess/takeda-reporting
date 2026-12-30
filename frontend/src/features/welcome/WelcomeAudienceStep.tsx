import { Button, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";

interface WelcomeAudienceStepProps {
  isRTLValue: boolean;
  onSelectRole: (role: "patient" | "family" | "hcp") => void;
}

export function WelcomeAudienceStep({ isRTLValue, onSelectRole }: WelcomeAudienceStepProps) {
  const { t } = useTranslation();

  const roles: Array<{ key: "patient" | "family" | "hcp"; label: string }> = [
    { key: "patient", label: t("welcome.roles.patient") },
    { key: "family", label: t("welcome.roles.family") },
    { key: "hcp", label: t("welcome.roles.hcp") },
  ];

  return (
    <>
      <Heading as="h2" size="lg" mb={2} color="gray.800" fontWeight="600" textAlign={isRTLValue ? "right" : "left"}>
        {t("welcome.whoAreYou")}
      </Heading>
      <Text fontSize="sm" color="gray.600" mb={8} textAlign={isRTLValue ? "right" : "left"}>
        {t("welcome.roleDescription")}
      </Text>
      <SimpleGrid columns={{ base: 1, sm: 2, md: 3 }} spacing={4}>
        {roles.map((r) => (
          <Button
            key={r.key}
            variant="outline"
            borderColor="gray.300"
            borderWidth="2px"
            height={{ base: "80px", md: "110px" }}
            borderRadius="xl"
            color="gray.700"
            onClick={() => onSelectRole(r.key)}
            _hover={{
              borderColor: "#CE0037",
              bg: "red.50",
              color: "#CE0037",
              transform: "translateY(-4px)",
              shadow: "xl",
            }}
            transition="all 0.3s"
            fontSize={{ base: "sm", md: "md" }}
            fontWeight="600"
            whiteSpace="normal"
            textAlign="center"
          >
            {r.label}
          </Button>
        ))}
      </SimpleGrid>
    </>
  );
}
