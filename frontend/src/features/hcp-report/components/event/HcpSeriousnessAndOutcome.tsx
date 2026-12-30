import { Box, FormControl, FormLabel, Radio, RadioGroup, Stack, Text } from "@chakra-ui/react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

export function HcpSeriousnessAndOutcome({
  prefix,
  firstProductName,
}: {
  prefix: string;
  firstProductName?: string;
}) {
  const { t } = useTranslation();
  const { setValue, watch } = useFormContext();

  return (
    <>
      <FormControl mb={6}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.hcp.eventDetails.seriousness.label")}</FormLabel>
        <RadioGroup value={watch(`${prefix}.seriousness`)} onChange={(val) => setValue(`${prefix}.seriousness`, val)}>
          <Stack direction="row" spacing={6} flexWrap="wrap">
            <Radio value="not-serious" colorScheme="red">{t("forms.hcp.eventDetails.seriousness.not-serious")}</Radio>
            <Radio value="medical-intervention" colorScheme="red">{t("forms.hcp.eventDetails.seriousness.medical-intervention")}</Radio>
            <Radio value="hospitalization" colorScheme="red">{t("forms.hcp.eventDetails.seriousness.hospitalization")}</Radio>
            <Radio value="life-threatening" colorScheme="red">{t("forms.hcp.eventDetails.seriousness.life-threatening")}</Radio>
            <Radio value="disability" colorScheme="red">{t("forms.hcp.eventDetails.seriousness.disability")}</Radio>
            <Radio value="congenital" colorScheme="red">{t("forms.hcp.eventDetails.seriousness.congenital")}</Radio>
            <Radio value="medically-significant" colorScheme="red">{t("forms.hcp.eventDetails.seriousness.medically-significant")}</Radio>
            <Radio value="death" colorScheme="red">{t("forms.hcp.eventDetails.seriousness.death")}</Radio>
          </Stack>
        </RadioGroup>
      </FormControl>

      <FormControl mb={8}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.hcp.eventDetails.outcome.label")}</FormLabel>
        <RadioGroup value={watch(`${prefix}.outcome`)} onChange={(val) => setValue(`${prefix}.outcome`, val)}>
          <Stack direction="row" spacing={6} flexWrap="wrap">
            <Radio value="recovered" colorScheme="red">{t("forms.hcp.eventDetails.outcome.recovered")}</Radio>
            <Radio value="recovered-lasting" colorScheme="red">{t("forms.hcp.eventDetails.outcome.recovered-lasting")}</Radio>
            <Radio value="improved" colorScheme="red">{t("forms.hcp.eventDetails.outcome.improved")}</Radio>
            <Radio value="ongoing" colorScheme="red">{t("forms.hcp.eventDetails.outcome.ongoing")}</Radio>
          </Stack>
        </RadioGroup>
      </FormControl>

      <Box mt={10} mb={6}>
        <Text fontWeight="600" color="gray.700" fontSize="sm">{t("forms.hcp.eventDetails.relatedness.label")}</Text>
      </Box>

      <Box p={5} bg="gray.50" borderRadius="xl" mb={8} border="1px solid" borderColor="gray.100" boxShadow="sm">
        <Text fontWeight="700" mb={4} color="gray.800" fontSize="sm">
          {t("forms.hcp.eventDetails.relatedness.suspectProduct", { product: firstProductName || t("forms.patient.common.unknown") })}
        </Text>
        <RadioGroup value={watch(`${prefix}.relatedToProduct`)} onChange={(val) => setValue(`${prefix}.relatedToProduct`, val)}>
          <Stack spacing={2}>
            <Radio value="yes" colorScheme="red">{t("forms.patient.common.yes")}</Radio>
            <Radio value="no" colorScheme="red">{t("forms.patient.common.no")}</Radio>
            <Radio value="unknown" colorScheme="red">{t("forms.patient.common.unknown")}</Radio>
          </Stack>
        </RadioGroup>
      </Box>
    </>
  );
}
