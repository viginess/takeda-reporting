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
  Textarea,
  VStack,
} from "@chakra-ui/react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { HiPlus } from "react-icons/hi2";

interface MedicalHistorySectionProps {
  inputStyles: any;
  hasRelevantHistory: string;
  setHasRelevantHistory: (val: string) => void;
}

export function MedicalHistorySection({
  inputStyles,
  hasRelevantHistory,
  setHasRelevantHistory,
}: MedicalHistorySectionProps) {
  const { t } = useTranslation();
  const { setValue, register, control, watch } = useFormContext();
  const { fields: historyFields, append: appendHistory, remove: removeHistory } = useFieldArray({
    control,
    name: "medicalHistory",
  });

  return (
    <>
      <FormControl mb={6}>
        <FormLabel fontWeight="500" color="gray.700">
          {t("forms.patient.additionalDetails.medicalHistoryLabel")}
        </FormLabel>
        <RadioGroup
          value={watch("hasRelevantHistory") || hasRelevantHistory}
          onChange={(val) => {
            setHasRelevantHistory(val);
            setValue("hasRelevantHistory", val);
          }}
        >
          <Stack direction="row" spacing={6}>
            <Radio value="yes" colorScheme="red">{t("forms.patient.common.yes")}</Radio>
            <Radio value="no" colorScheme="red">{t("forms.patient.common.no")}</Radio>
          </Stack>
        </RadioGroup>
      </FormControl>

      {hasRelevantHistory === "yes" && (
        <VStack spacing={6} align="stretch" mb={8}>
          {historyFields.map((field, index) => (
            <Box key={field.id} p={4} bg="gray.50" borderRadius="lg" borderWidth="1px" borderColor="gray.200">
              <Flex justify="space-between" align="center" mb={4}>
                <Text fontWeight="600" color="gray.700">
                  {t("forms.patient.additionalDetails.historyIndex", { index: index + 1 })}
                </Text>
                {index > 0 && (
                  <Button size="xs" variant="ghost" colorScheme="red" onClick={() => removeHistory(index)}>
                    {t("forms.patient.common.remove")}
                  </Button>
                )}
              </Flex>
              <FormControl mb={4}>
                <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.additionalDetails.conditionNameLabel")}</FormLabel>
                <Input placeholder={t("forms.patient.additionalDetails.conditionNamePlaceholder")} {...inputStyles} {...register(`medicalHistory.${index}.conditionName`)} />
              </FormControl>
              <FormControl mb={4}>
                <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.additionalDetails.historyDatesLabel")}</FormLabel>
                <Flex gap={3} flexWrap="wrap" align="center" mb={2}>
                  <Input
                    key={watch(`medicalHistory.${index}.startDate`) === "Unknown" ? "untouchable" : "selectable"}
                    type={watch(`medicalHistory.${index}.startDate`) === "Unknown" ? "text" : "date"}
                    value={watch(`medicalHistory.${index}.startDate`) === "Unknown" ? t("forms.patient.common.unknown") : watch(`medicalHistory.${index}.startDate`)}
                    placeholder={t("forms.patient.productDetails.startDatePlaceholder")}
                    flex="1"
                    minW="140px"
                    {...inputStyles}
                    {...register(`medicalHistory.${index}.startDate`)}
                  />
                  <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`medicalHistory.${index}.startDate`, "Unknown")}>
                    {t("forms.patient.common.unknown")}
                  </Button>
                </Flex>
                <Flex gap={3} flexWrap="wrap" align="center">
                  <Input
                    key={["Unknown", "Ongoing"].includes(watch(`medicalHistory.${index}.endDate`)) ? "untouchable" : "selectable"}
                    type={["Unknown", "Ongoing"].includes(watch(`medicalHistory.${index}.endDate`)) ? "text" : "date"}
                    value={
                      watch(`medicalHistory.${index}.endDate`) === "Unknown"
                        ? t("forms.patient.common.unknown")
                        : watch(`medicalHistory.${index}.endDate`) === "Ongoing"
                        ? t("forms.patient.common.ongoing")
                        : watch(`medicalHistory.${index}.endDate`)
                    }
                    placeholder={t("forms.patient.productDetails.endDatePlaceholder")}
                    flex="1"
                    minW="140px"
                    {...inputStyles}
                    {...register(`medicalHistory.${index}.endDate`)}
                  />
                  <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`medicalHistory.${index}.endDate`, "Unknown")}>
                    {t("forms.patient.common.unknown")}
                  </Button>
                  <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`medicalHistory.${index}.endDate`, "Ongoing")}>
                    {t("forms.patient.common.ongoing")}
                  </Button>
                </Flex>
              </FormControl>
              <FormControl mb={4}>
                <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.additionalDetails.historyInfoLabel")}</FormLabel>
                <Textarea placeholder={t("forms.patient.additionalDetails.historyInfoPlaceholder")} rows={4} maxLength={500} {...inputStyles} {...register(`medicalHistory.${index}.info`)} />
              </FormControl>
            </Box>
          ))}
          <Button variant="ghost" size="sm" color="#CE0037" leftIcon={<HiPlus />} onClick={() => appendHistory({ conditionName: "" })} alignSelf="flex-start">
            {t("forms.patient.additionalDetails.addAnotherCondition")}
          </Button>
        </VStack>
      )}
    </>
  );
}
