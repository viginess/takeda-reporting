import { Box, Button, Flex, Heading } from "@chakra-ui/react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { HiPlus } from "react-icons/hi2";
import { ProductDetails } from "../../patient-report/components/product/ProductDetails";
import { EventDetails } from "../../patient-report/components/event/EventDetails";

export function FamilyProductStep({ inputStyles }: { inputStyles: any }) {
  const { t } = useTranslation();
  const { control } = useFormContext();
  const { fields, append, remove } = useFieldArray({ control, name: "products" });

  return (
    <Box mt={12}>
      {fields.map((field, index) => (
        <Box key={field.id} mb={10} position="relative" p={{ base: 4, md: 6 }} border="1px solid" borderColor="gray.100" borderRadius="xl" bg="white" shadow="sm">
          <Flex justify="space-between" align="center" mb={6}>
            <Heading as="h3" size="md" color="gray.700">
              {t("forms.patient.productDetails.productLabel")} #{index + 1}
            </Heading>
            {index > 0 && (
              <Button size="sm" variant="ghost" colorScheme="red" onClick={() => remove(index)}>
                {t("forms.patient.common.removeProduct")}
              </Button>
            )}
          </Flex>
          <ProductDetails inputStyles={inputStyles} index={index} />
        </Box>
      ))}
      <Button
        leftIcon={<HiPlus />}
        onClick={() => append({
          productName: "",
          conditions: [{ name: "" }],
          batches: [{ batchNumber: "", expiryDate: "", startDate: "", endDate: "", dosage: "" }],
        })}
        mb={8}
        width="full"
        bg="#CE0037"
        color="white"
        fontWeight={600}
        borderRadius="lg"
        size="lg"
        _hover={{ bg: "#E31C5F" }}
      >
        {t("forms.patient.productDetails.addProduct", "Add Another Product")}
      </Button>
    </Box>
  );
}

export function FamilyEventStep({
  inputStyles,
  symptomTreated,
  setSymptomTreated,
}: {
  inputStyles: any;
  symptomTreated: string;
  setSymptomTreated: (val: string) => void;
}) {
  const { t } = useTranslation();
  const { control } = useFormContext();
  const { fields, append, remove } = useFieldArray({ control, name: "symptoms" });

  return (
    <Box mt={12}>
      {fields.map((field, index) => (
        <Box key={field.id} mb={10} position="relative" p={{ base: 4, md: 6 }} border="1px solid" borderColor="gray.100" borderRadius="xl" bg="white" shadow="sm">
          <Flex justify="space-between" align="center" mb={6}>
            <Heading as="h3" size="md" color="gray.700">
              {t("forms.patient.eventDetails.symptom", "Symptom")} #{index + 1}
            </Heading>
            {index > 0 && (
              <Button size="sm" variant="ghost" colorScheme="red" onClick={() => remove(index)}>
                {t("forms.patient.common.removeSymptom")}
              </Button>
            )}
          </Flex>
          <EventDetails
            inputStyles={inputStyles}
            index={index}
            symptomNumber={index + 1}
            symptomTreated={symptomTreated}
            setSymptomTreated={setSymptomTreated}
          />
        </Box>
      ))}
      <Button
        leftIcon={<HiPlus />}
        onClick={() => append({ name: "", seriousness: [], outcome: "" })}
        mb={8}
        width="full"
        bg="#CE0037"
        color="white"
        fontWeight={600}
        borderRadius="lg"
        size="lg"
        _hover={{ bg: "#E31C5F" }}
      >
        {t("forms.patient.eventDetails.addSymptom", "Add Another Symptom")}
      </Button>
    </Box>
  );
}
