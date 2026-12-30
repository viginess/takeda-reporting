import {
  Box,
  FormControl,
  FormLabel,
  Input,
  Flex,
  Button,
  Heading,
  Text,
  Select,
  VStack,
} from "@chakra-ui/react";
import { DrugSearchInput } from "../../../../shared/components/whodrug/DrugSearchInput";
import { HiPlus } from "react-icons/hi2";
import { useFormContext, useFieldArray } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { HcpProductBatchItem } from "./HcpProductBatchItem";

interface HcpProductDetailsProps {
  inputStyles: any;
  index?: number;
  onAddProduct?: () => void;
}

export function HcpProductDetails({
  inputStyles,
  index = 0,
  onAddProduct,
}: HcpProductDetailsProps) {
  const { t } = useTranslation();
  const { setValue, register, control, watch } = useFormContext();

  const {
    fields: conditionFields,
    append: appendCondition,
    remove: removeCondition,
  } = useFieldArray({
    control,
    name: `products.${index}.conditions`,
  });

  const {
    fields: batchFields,
    append: appendBatch,
    remove: removeBatch,
  } = useFieldArray({
    control,
    name: `products.${index}.batches`,
  });

  // Initialize batch array if empty
  if (batchFields.length === 0) {
    appendBatch({
      batchNumber: "",
      expiryDate: "",
      startDate: "",
      endDate: "",
      dosage: "",
    });
  }

  const prefix = `products.${index}`;

  return (
    <>
      <Heading as="h2" size="lg" mb={2} color="gray.800" fontWeight="600">
        {t("forms.patient.productDetails.title")}
      </Heading>
      <Text fontSize="sm" color="gray.600" mb={6}>
        {t("forms.patient.productDetails.subtitle")}
      </Text>

      <FormControl mb={2} isRequired>
        <DrugSearchInput
          value={watch(`${prefix}.productName`) || ""}
          onChange={(name, code, extra) => {
            setValue(`${prefix}.productName`, name, { shouldValidate: true });
            if (code) {
              setValue(`${prefix}.whodrugCode`, code);
              // Auto-fill manufacturer if available
              if (extra?.manufacturer) {
                setValue(`${prefix}.manufacturerName`, extra.manufacturer);
              }
            } else {
              setValue(`${prefix}.whodrugCode`, "");
            }
          }}
          inputStyles={inputStyles}
        />
      </FormControl>

      <FormControl mb={2} isRequired>
        <FormLabel fontWeight="500" color="gray.700">
          {t("forms.patient.productDetails.manufacturerLabel")}
        </FormLabel>
        <Input
          placeholder={t("forms.patient.productDetails.manufacturerPlaceholder")}
          {...inputStyles}
          {...register(`${prefix}.manufacturerName`)}
        />
      </FormControl>

      <FormControl mb={6}>
        <FormLabel fontWeight="500" color="gray.700">
          {t("forms.patient.productDetails.conditionLabel")}
        </FormLabel>
        <VStack align="stretch" spacing={3}>
          {conditionFields.map((field, cIdx) => (
            <Flex key={field.id} gap={3} flexWrap="wrap">
              <Input
                placeholder={t(
                  "forms.patient.productDetails.conditionPlaceholder",
                  "e.g. Headache, Back pain"
                )}
                {...inputStyles}
                {...register(`${prefix}.conditions.${cIdx}.name`)}
              />
              <Button
                variant="outline"
                size="lg"
                borderColor="gray.300"
                onClick={() =>
                  setValue(
                    `${prefix}.conditions.${cIdx}.name`,
                    t("forms.patient.common.unknown")
                  )
                }
              >
                {t("forms.patient.common.unknown")}
              </Button>
              {cIdx > 0 && (
                <Button
                  variant="ghost"
                  colorScheme="red"
                  size="lg"
                  onClick={() => removeCondition(cIdx)}
                >
                  {t("forms.patient.common.remove")}
                </Button>
              )}
            </Flex>
          ))}
        </VStack>
        <Button
          variant="ghost"
          size="sm"
          mt={2}
          color="#CE0037"
          leftIcon={<HiPlus />}
          onClick={() => appendCondition({ name: "" })}
        >
          {t("forms.patient.productDetails.addCondition")}
        </Button>
      </FormControl>

      <Box mt={10} mb={6}>
        <Text fontWeight="600" color="gray.700">
          {t("forms.patient.productDetails.batchTitle")}
        </Text>
        <Box
          borderBottom="2px solid"
          borderColor="#CE0037"
          mt={2}
          mb={6}
          w="full"
          maxW="200px"
        />
      </Box>

      {batchFields.map((field, bIdx) => (
        <HcpProductBatchItem
          key={field.id}
          prefix={prefix}
          bIdx={bIdx}
          inputStyles={inputStyles}
          onRemove={bIdx > 0 ? () => removeBatch(bIdx) : undefined}
        />
      ))}

      <Button
        variant="ghost"
        size="sm"
        mb={8}
        color="#CE0037"
        leftIcon={<HiPlus />}
        onClick={() =>
          appendBatch({
            batchNumber: "",
            expiryDate: "",
            startDate: "",
            endDate: "",
          })
        }
      >
        {t("forms.patient.productDetails.addBatch")}
      </Button>

      <FormControl mb={8}>
        <FormLabel fontWeight="500" color="gray.700">
          {t("forms.hcp.productDetails.actionTakenLabel")}
        </FormLabel>
        <Select
          placeholder={t("forms.patient.common.selectOption")}
          {...inputStyles}
          {...register(`${prefix}.actionTaken`)}
        >
          <option value="no-change">
            {t("forms.hcp.productDetails.actions.no-change")}
          </option>
          <option value="dose-decreased">
            {t("forms.hcp.productDetails.actions.dose-decreased")}
          </option>
          <option value="dose-increased">
            {t("forms.hcp.productDetails.actions.dose-increased")}
          </option>
          <option value="withdrawn">
            {t("forms.hcp.productDetails.actions.withdrawn")}
          </option>
          <option value="unknown">
            {t("forms.hcp.productDetails.actions.unknown")}
          </option>
          <option value="not-applicable">
            {t("forms.hcp.productDetails.actions.not-applicable")}
          </option>
          <option value="suspended-interrupted">
            {t("forms.hcp.productDetails.actions.suspended-interrupted")}
          </option>
        </Select>
      </FormControl>

      {onAddProduct && (
        <Button
          mb={4}
          width="full"
          bg="#CE0037"
          color="white"
          fontWeight={600}
          borderRadius="lg"
          size="lg"
          _hover={{ bg: "#E31C5F" }}
          leftIcon={<HiPlus />}
          onClick={onAddProduct}
        >
          {t("forms.patient.productDetails.anotherProduct")}
        </Button>
      )}
    </>
  );
}
