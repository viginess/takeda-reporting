import {
  Box,
  Button,
  Checkbox,
  CheckboxGroup,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Text,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { HiPlus } from "react-icons/hi2";

interface LabTestsSectionProps {
  inputStyles: any;
  labTestsPerformed: string;
  setLabTestsPerformed: (val: string) => void;
}

export function LabTestsSection({
  inputStyles,
  labTestsPerformed,
  setLabTestsPerformed,
}: LabTestsSectionProps) {
  const { t } = useTranslation();
  const { setValue, register, control, watch } = useFormContext();
  const { fields: labTestFields, append: appendLabTest, remove: removeLabTest } = useFieldArray({
    control,
    name: "labTests",
  });

  return (
    <>
      <FormControl mb={6}>
        <FormLabel fontWeight="500" color="gray.700">
          {t("forms.patient.additionalDetails.labTestsLabel")}
        </FormLabel>
        <RadioGroup
          value={watch("labTestsPerformed") || labTestsPerformed}
          onChange={(val) => {
            setLabTestsPerformed(val);
            setValue("labTestsPerformed", val);
          }}
        >
          <Stack direction="row" spacing={6}>
            <Radio value="yes" colorScheme="red">{t("forms.patient.common.yes")}</Radio>
            <Radio value="no" colorScheme="red">{t("forms.patient.common.no")}</Radio>
          </Stack>
        </RadioGroup>
      </FormControl>

      {labTestsPerformed === "yes" && (
        <VStack spacing={6} align="stretch" mb={8}>
          {labTestFields.map((field, index) => (
            <Box key={field.id} p={4} bg="gray.50" borderRadius="lg" borderWidth="1px" borderColor="gray.200">
              <Flex justify="space-between" align="center" mb={4}>
                <Text fontWeight="600" color="gray.700">
                  {t("forms.patient.additionalDetails.testIndex", { index: index + 1 })}
                </Text>
                {index > 0 && (
                  <Button size="xs" variant="ghost" colorScheme="red" onClick={() => removeLabTest(index)}>
                    {t("forms.patient.common.remove")}
                  </Button>
                )}
              </Flex>
              <FormControl mb={4}>
                <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.additionalDetails.testNameLabel")}</FormLabel>
                <Input placeholder={t("forms.patient.additionalDetails.testNamePlaceholder")} {...inputStyles} {...register(`labTests.${index}.testName`)} />
              </FormControl>
              <FormControl mb={4}>
                <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.additionalDetails.testResultLabel")}</FormLabel>
                <Flex gap={3} flexWrap="wrap">
                  <Select placeholder={t("forms.patient.common.none")} flex="1" {...inputStyles} {...register(`labTests.${index}.testQualifier`)}>
                    <option value="none">{t("forms.patient.common.none")}</option>
                    <option value="greater-than">&gt;</option>
                    <option value="greater-than-equal">&gt;=</option>
                    <option value="less-than">&lt;</option>
                    <option value="less-than-equal">&lt;=</option>
                    <option value="equal">=</option>
                    <option value="unknown">{t("forms.patient.common.unknown")}</option>
                  </Select>
                  <Input placeholder={t("forms.patient.additionalDetails.testValuePlaceholder")} flex="1" minW="140px" {...inputStyles} {...register(`labTests.${index}.testValue`)} />
                </Flex>
              </FormControl>
              <FormControl mb={4}>
                <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.additionalDetails.testOutcomeLabel")}</FormLabel>
                <CheckboxGroup colorScheme="red" onChange={(val) => setValue(`labTests.${index}.outcome`, val)}>
                  <Stack direction="row" spacing={6} flexWrap="wrap">
                    <Checkbox value="positive">{t("forms.patient.additionalDetails.testOutcomes.positive")}</Checkbox>
                    <Checkbox value="negative">{t("forms.patient.additionalDetails.testOutcomes.negative")}</Checkbox>
                    <Checkbox value="borderline">{t("forms.patient.additionalDetails.testOutcomes.borderline")}</Checkbox>
                    <Checkbox value="inconclusive">{t("forms.patient.additionalDetails.testOutcomes.inconclusive")}</Checkbox>
                  </Stack>
                </CheckboxGroup>
              </FormControl>
              <FormControl mb={4}>
                <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.additionalDetails.testCommentsLabel")}</FormLabel>
                <Textarea placeholder={t("forms.patient.additionalDetails.anythingElsePlaceholder")} rows={4} {...inputStyles} {...register(`labTests.${index}.testComments`)} />
              </FormControl>
            </Box>
          ))}
          <Button variant="ghost" size="sm" color="#CE0037" leftIcon={<HiPlus />} onClick={() => appendLabTest({ testName: "" })} alignSelf="flex-start">
            {t("forms.patient.additionalDetails.addAnotherTest")}
          </Button>
        </VStack>
      )}
    </>
  );
}
