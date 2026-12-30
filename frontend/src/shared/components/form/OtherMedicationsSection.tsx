import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Radio,
  RadioGroup,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { HiPlus } from "react-icons/hi2";

interface OtherMedicationsSectionProps {
  inputStyles: any;
  takingOtherMeds: string;
  setTakingOtherMeds: (val: string) => void;
  questionLabel: string;
  productLabel: string;
  datesLabel: string;
  addButtonLabel: string;
}

export function OtherMedicationsSection({
  inputStyles,
  takingOtherMeds,
  setTakingOtherMeds,
  questionLabel,
  productLabel,
  datesLabel,
  addButtonLabel,
}: OtherMedicationsSectionProps) {
  const { t } = useTranslation();
  const { setValue, register, control, watch } = useFormContext();
  const { fields: otherMedFields, append: appendOtherMed, remove: removeOtherMed } = useFieldArray({
    control,
    name: "otherMedications",
  });

  return (
    <>
      <FormControl mb={6}>
        <FormLabel fontWeight="500" color="gray.700">{questionLabel}</FormLabel>
        <RadioGroup
          value={watch("takingOtherMeds") || takingOtherMeds}
          onChange={(val) => {
            setTakingOtherMeds(val);
            setValue("takingOtherMeds", val);
          }}
        >
          <Stack direction="row" spacing={6}>
            <Radio value="yes" colorScheme="red">{t("forms.patient.common.yes")}</Radio>
            <Radio value="no" colorScheme="red">{t("forms.patient.common.no")}</Radio>
          </Stack>
        </RadioGroup>
      </FormControl>

      {takingOtherMeds === "yes" && (
        <VStack spacing={6} align="stretch" mb={8}>
          {otherMedFields.map((field, index) => (
            <Box key={field.id} p={4} bg="gray.50" borderRadius="lg" borderWidth="1px" borderColor="gray.200">
              <Flex justify="space-between" align="center" mb={4}>
                <Text fontWeight="600" color="gray.700">
                  {t("forms.patient.additionalDetails.medicationIndex", { index: index + 1 })}
                </Text>
                {index > 0 && (
                  <Button size="xs" variant="ghost" colorScheme="red" onClick={() => removeOtherMed(index)}>
                    {t("forms.patient.common.remove")}
                  </Button>
                )}
              </Flex>
              <FormControl mb={4}>
                <FormLabel fontWeight="500" color="gray.700">{productLabel}</FormLabel>
                <Input placeholder={t("forms.patient.productDetails.productNamePlaceholder")} {...inputStyles} {...register(`otherMedications.${index}.product`)} />
              </FormControl>
              <FormControl mb={4}>
                <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.productDetails.conditionLabel")}</FormLabel>
                <Input placeholder={t("forms.patient.productDetails.conditionPlaceholder")} {...inputStyles} {...register(`otherMedications.${index}.condition`)} />
                <Button variant="outline" size="sm" mt={2} borderColor="gray.300" onClick={() => setValue(`otherMedications.${index}.condition`, t("forms.patient.common.unknown"))}>
                  {t("forms.patient.common.unknown")}
                </Button>
              </FormControl>
              <FormControl mb={4}>
                <FormLabel fontWeight="500" color="gray.700">{datesLabel}</FormLabel>
                <Flex gap={3} flexWrap="wrap" align="center" mb={2}>
                  <Input
                    key={watch(`otherMedications.${index}.startDate`) === "Unknown" ? "untouchable" : "selectable"}
                    type={watch(`otherMedications.${index}.startDate`) === "Unknown" ? "text" : "date"}
                    placeholder={t("forms.patient.productDetails.startDatePlaceholder")}
                    flex="1"
                    minW="140px"
                    {...inputStyles}
                    {...register(`otherMedications.${index}.startDate`)}
                  />
                  <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`otherMedications.${index}.startDate`, "Unknown")}>
                    {t("forms.patient.common.unknown")}
                  </Button>
                </Flex>
                <Flex gap={3} flexWrap="wrap" align="center">
                  <Input
                    key={["Unknown", "Ongoing"].includes(watch(`otherMedications.${index}.endDate`)) ? "untouchable" : "selectable"}
                    type={["Unknown", "Ongoing"].includes(watch(`otherMedications.${index}.endDate`)) ? "text" : "date"}
                    placeholder={t("forms.patient.productDetails.endDatePlaceholder")}
                    flex="1"
                    minW="140px"
                    {...inputStyles}
                    {...register(`otherMedications.${index}.endDate`)}
                  />
                  <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`otherMedications.${index}.endDate`, "Unknown")}>
                    {t("forms.patient.common.unknown")}
                  </Button>
                  <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`otherMedications.${index}.endDate`, "Ongoing")}>
                    {t("forms.patient.common.ongoing")}
                  </Button>
                </Flex>
              </FormControl>
            </Box>
          ))}
          <Button variant="ghost" size="sm" color="#CE0037" leftIcon={<HiPlus />} onClick={() => appendOtherMed({ product: "", condition: "" })} alignSelf="flex-start">
            {addButtonLabel}
          </Button>
        </VStack>
      )}
    </>
  );
}
