import { Box, Button, ButtonGroup, Flex, Heading, Image, Link, Spacer, Text, Wrap, WrapItem } from "@chakra-ui/react";
import { NextButton, SubmitButton } from "@saas-ui/forms";
import { useStepperContext } from "@saas-ui/react";
import { useTranslation } from "react-i18next";
import logo from "../../../assets/logo.jpg";

export function ReportFormHeader({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <Flex
      as="header"
      align="center"
      justify="space-between"
      px={{ base: 4, md: 6 }}
      py={{ base: 3, md: 4 }}
      bg="white"
      boxShadow="sm"
      borderBottom="1px solid"
      borderColor="gray.100"
    >
      {onBack ? (
        <Box as="button" onClick={onBack} p={0} minW="auto" h="auto">
          <Image src={logo} alt="Clin Solutions L.L.C." h={{ base: "32px", md: "48px" }} cursor="pointer" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))" />
        </Box>
      ) : (
        <Link href="/">
          <Image src={logo} alt="Clin Solutions L.L.C." h={{ base: "32px", md: "48px" }} cursor="pointer" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))" />
        </Link>
      )}
      <Heading as="h1" size={{ base: "xs", sm: "sm", md: "md" }} fontWeight="600" color="gray.800" noOfLines={1} ml={2}>
        {title}
      </Heading>
      <Box w={{ base: "0px", sm: "32px" }} />
    </Flex>
  );
}

export function ReportFormNavigation({ primaryButtonStyles }: { primaryButtonStyles: any }) {
  const { t } = useTranslation();
  const { prevStep, isFirstStep, isCompleted, isLastStep } = useStepperContext();

  if (isCompleted) return null;

  return (
    <ButtonGroup w="full" mt={8}>
      {!isFirstStep && (
        <Button variant="outline" size="lg" borderRadius="lg" onClick={prevStep}>
          {t("common.back", "Back")}
        </Button>
      )}
      <Spacer />
      {isLastStep ? (
        <SubmitButton {...primaryButtonStyles} size="lg" borderRadius="lg">
          {t("forms.patient.submit", "Submit")}
        </SubmitButton>
      ) : (
        <NextButton size="lg" borderRadius="lg" label={t("common.continue", "Next")} {...primaryButtonStyles} />
      )}
    </ButtonGroup>
  );
}

export function ReportFormFooter({ footerText }: { footerText: string }) {
  return (
    <Box as="footer" py={5} px={6} textAlign="center" fontSize="sm" color="gray.600" bg="white" borderTop="1px solid" borderColor="gray.200">
      <Text lineHeight="tall" mb={4}>{footerText}</Text>
      <Wrap justify="center" spacing={{ base: 2, md: 4 }} align="center" fontSize="xs">
        <WrapItem>
          <Link href="/privacy-policy" isExternal color="gray.500" _hover={{ color: "#CE0037" }}>Privacy Policy</Link>
        </WrapItem>
        <WrapItem display={{ base: "none", sm: "block" }}><Text color="gray.300">|</Text></WrapItem>
        <WrapItem>
          <Link href="/terms-conditions" isExternal color="gray.500" _hover={{ color: "#CE0037" }}>Terms &amp; Conditions</Link>
        </WrapItem>
        <WrapItem display={{ base: "none", sm: "block" }}><Text color="gray.300">|</Text></WrapItem>
        <WrapItem>
          <Link href="/contact" isExternal color="gray.500" _hover={{ color: "#CE0037" }}>Contact</Link>
        </WrapItem>
      </Wrap>
      <Text mt={4} fontSize="2xs">Copyright © 2026 Clin Solutions L.L.C.</Text>
    </Box>
  );
}
