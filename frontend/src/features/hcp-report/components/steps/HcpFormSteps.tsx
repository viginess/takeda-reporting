import { Box, Button, Flex } from "@chakra-ui/react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { HiPlus } from "react-icons/hi2";
import { HcpProductDetails } from "../product/HcpProductDetails";
import { HcpEventDetails } from "../event/HcpEventDetails";

export function HcpProductStep({ inputStyles }: { inputStyles: any }) {
  const { control } = useFormContext();
  const { fields, append, remove } = useFieldArray({ control, name: "products" });

  return (
    <Box mt={12}>
      {fields.map((field, index) => (
        <Box key={field.id} mb={10} position="relative" p={{ base: 4, md: 6 }} border="1px solid" borderColor="gray.100" borderRadius="xl" bg="white" shadow="sm">
          {index > 0 && (
            <Flex justify="flex-end" mb={2}>
              <Button size="sm" variant="ghost" colorScheme="red" onClick={() => remove(index)}>
                Remove product
              </Button>
            </Flex>
          )}
          <HcpProductDetails
            inputStyles={inputStyles}
            index={index}
            onAddProduct={() => append({ productName: "", whodrugCode: "", condition: "" })}
          />
          {index < fields.length - 1 && <Box borderBottom="1px solid" borderColor="gray.100" my={10} />}
        </Box>
      ))}
    </Box>
  );
}

export function HcpEventStep({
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
          {index > 0 && (
            <Flex justify="flex-end" mb={2}>
              <Button size="sm" variant="ghost" colorScheme="red" onClick={() => remove(index)}>
                Remove symptom
              </Button>
            </Flex>
          )}
          <HcpEventDetails
            inputStyles={inputStyles}
            index={index}
            symptomNumber={index + 1}
            symptomTreated={symptomTreated}
            setSymptomTreated={setSymptomTreated}
          />
        </Box>
      ))}
      <Button
        mb={8}
        width="full"
        bg="#CE0037"
        color="white"
        fontWeight={600}
        borderRadius="lg"
        size="lg"
        _hover={{ bg: "#E31C5F" }}
        leftIcon={<HiPlus />}
        onClick={() => append({ name: "", seriousness: [], outcome: "" })}
      >
        {t("forms.patient.eventDetails.addAnother")}
      </Button>
    </Box>
  );
}
