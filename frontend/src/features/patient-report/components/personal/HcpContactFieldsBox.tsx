import { Box, FormControl, FormLabel, Input, Text } from "@chakra-ui/react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

export function HcpContactFieldsBox({ inputStyles }: { inputStyles: any }) {
  const { t } = useTranslation();
  const { register } = useFormContext();

  return (
    <Box mb={8} p={4} bg="gray.50" borderRadius="lg" borderWidth="1px" borderColor="gray.200">
      <Text fontWeight="600" mb={4} color="gray.700">{t("forms.patient.personalDetails.hcpTitle")}</Text>
      <FormControl mb={4}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.personalDetails.firstNameLabel")}</FormLabel>
        <Input placeholder={t("forms.patient.personalDetails.firstNamePlaceholder")} {...inputStyles} {...register("hcpDetails.firstName")} />
      </FormControl>
      <FormControl mb={4}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.personalDetails.lastNameLabel")}</FormLabel>
        <Input placeholder={t("forms.patient.personalDetails.lastNamePlaceholder")} {...inputStyles} {...register("hcpDetails.lastName")} />
      </FormControl>
      <Text fontWeight="600" mb={3} color="gray.700" fontSize="sm">{t("forms.patient.personalDetails.hcpContactMethodSubtitle")}</Text>
      <FormControl mb={4}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.personalDetails.emailLabel")}</FormLabel>
        <Input placeholder={t("forms.patient.personalDetails.emailPlaceholder")} type="email" {...inputStyles} {...register("hcpDetails.email")} />
      </FormControl>
      <FormControl mb={4}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.personalDetails.phoneLabel", "Phone number")}</FormLabel>
        <Input placeholder={t("forms.patient.personalDetails.phonePlaceholder", "Enter number including area code")} type="tel" {...inputStyles} {...register("hcpDetails.phone")} />
      </FormControl>
      <Text fontWeight="600" mb={3} color="gray.700" fontSize="sm">{t("forms.patient.personalDetails.hcpAdditionalTitle")}</Text>
      <FormControl mb={4}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.personalDetails.institutionLabel")}</FormLabel>
        <Input placeholder={t("forms.patient.personalDetails.institutionPlaceholder")} {...inputStyles} {...register("hcpDetails.institution")} />
      </FormControl>
      <FormControl mb={4}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.personalDetails.addressLabel")}</FormLabel>
        <Input placeholder={t("forms.patient.personalDetails.addressPlaceholder")} {...inputStyles} {...register("hcpDetails.address")} />
      </FormControl>
      <FormControl mb={4}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.personalDetails.cityLabel")}</FormLabel>
        <Input placeholder={t("forms.patient.personalDetails.cityPlaceholder")} {...inputStyles} {...register("hcpDetails.city")} />
      </FormControl>
      <FormControl mb={4}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.personalDetails.stateLabel")}</FormLabel>
        <Input placeholder={t("forms.patient.personalDetails.statePlaceholder")} {...inputStyles} {...register("hcpDetails.state")} />
      </FormControl>
      <FormControl mb={4}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.personalDetails.zipLabel")}</FormLabel>
        <Input placeholder={t("forms.patient.personalDetails.zipPlaceholder")} {...inputStyles} {...register("hcpDetails.zipCode")} />
      </FormControl>
      <FormControl>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.personalDetails.countryLabel")}</FormLabel>
        <Input placeholder={t("forms.patient.personalDetails.countryPlaceholder")} {...inputStyles} {...register("hcpDetails.country")} />
      </FormControl>
    </Box>
  );
}
