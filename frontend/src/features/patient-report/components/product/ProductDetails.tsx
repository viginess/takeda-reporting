import {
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
import { ProductImageUpload } from "../../../../shared/components/upload/ProductImageUpload";
import { DrugSearchInput } from "../../../../shared/components/whodrug/DrugSearchInput";
import { HiPlus } from "react-icons/hi2";
import { useFormContext, useFieldArray } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { ProductBatchItem } from "./ProductBatchItem";

interface ProductDetailsProps {
  inputStyles: any;
  index?: number;
  onAddProduct?: () => void;
}

export function ProductDetails({
  inputStyles,
  index = 0,
  onAddProduct,
}: ProductDetailsProps) {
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

  const prefix = `products.${index}`;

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

  return (
    <>
      <Heading as="h2" size="lg" mb={2} color="gray.800" fontWeight="600">
        {t("forms.patient.productDetails.title")}
      </Heading>
      <Text fontSize="sm" color="gray.600" mb={6}>
        {t("forms.patient.productDetails.subtitle")}
      </Text>

      <FormControl mb={2} isRequired>
        <FormLabel fontWeight="500" color="gray.700">
          {t("forms.patient.productDetails.productNameLabel")}
        </FormLabel>
        <DrugSearchInput
          value={watch(`${prefix}.productName`) || ""}
          onChange={(name, code, extra) => {
            setValue(`${prefix}.productName`, name, { shouldValidate: true });
            if (code) {
              // User selected from dictionary — save the WHODrug code
              setValue(`${prefix}.whodrugCode`, code);
              // Auto-fill manufacturer if available
              if (extra?.manufacturer) {
                setValue(`${prefix}.manufacturerName`, extra.manufacturer);
              }
            } else {
              // User is typing free text — clear any previously saved code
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
                  setValue(`${prefix}.conditions.${cIdx}.name`, "Unknown")
                }
              >
                {t("forms.patient.common.unknown")}
              </Button>
              {cIdx > 0 && (
                <Button
                  variant="ghost"
                  colorScheme="blue"
                  size="lg"
                  onClick={() => removeCondition(cIdx)}
                >
                  {t("common.remove")}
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

      <Heading as="h3" size="md" mt={8} mb={4} color="gray.800" fontWeight="600">
        {t("forms.patient.productDetails.productInfoTitle")}
      </Heading>

      {batchFields.map((field, bIdx) => (
        <ProductBatchItem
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

      <FormControl mb={6}>
        <FormLabel fontWeight="500" color="gray.700">
          {t("forms.patient.productDetails.dosageLabel")}
        </FormLabel>
        <Input
          placeholder={t("forms.patient.productDetails.dosagePlaceholder")}
          {...inputStyles}
          {...register(`${prefix}.dosage`)}
        />
      </FormControl>

      <ProductImageUpload
        label={t("forms.patient.additionalDetails.attachmentsLabel")}
        onChange={(base64Array) => setValue(`${prefix}.images`, base64Array)}
      />

      <FormControl mb={6}>
        <FormLabel fontWeight="500" color="gray.700">
          {t("forms.patient.productDetails.actionTakenLabel")}
        </FormLabel>
        <Select
          placeholder={t("forms.patient.productDetails.actionTakenPlaceholder")}
          {...inputStyles}
          {...register(`${prefix}.actionTaken`)}
        >
          <option value="continued">
            {t("forms.patient.productDetails.actions.continued")}
          </option>
          <option value="stopped">
            {t("forms.patient.productDetails.actions.stopped")}
          </option>
          <option value="dose-reduced">
            {t("forms.patient.productDetails.actions.doseReduced")}
          </option>
          <option value="other">
            {t("forms.patient.productDetails.actions.other")}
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
          {t("forms.patient.productDetails.addAnother")}
        </Button>
      )}
    </>
  );
}
