import {
  Box, Button, Flex, FormControl, FormLabel, IconButton, Image, Input,
  InputGroup, InputRightElement, Popover, PopoverArrow, PopoverBody,
  PopoverCloseButton, PopoverContent, PopoverHeader, PopoverTrigger, Portal,
  Select, Text
} from "@chakra-ui/react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { HiQuestionMarkCircle } from "react-icons/hi2";
import { ProductImageUpload } from "../../../../shared/components/upload/ProductImageUpload";
import batchImg from "../../../../assets/batch.png";

export function HcpProductBatchItem({
  prefix,
  bIdx,
  inputStyles,
  onRemove,
}: {
  prefix: string;
  bIdx: number;
  inputStyles: any;
  onRemove?: () => void;
}) {
  const { t } = useTranslation();
  const { setValue, register, watch } = useFormContext();
  const unknown = t("forms.patient.common.unknown");
  const ongoing = t("forms.patient.common.ongoing");

  return (
    <Box p={4} border="1px solid" borderColor="gray.100" borderRadius="lg" mb={6}>
      {onRemove && (
        <Flex justify="flex-end" mb={2}>
          <Button size="xs" variant="ghost" colorScheme="red" onClick={onRemove}>
            {t("forms.patient.productDetails.removeBatch")}
          </Button>
        </Flex>
      )}
      <FormControl mb={6} isRequired>
        <FormLabel fontWeight="500" color="gray.700" mb={2}>{t("forms.patient.productDetails.batchLotNumberLabel")}</FormLabel>
        <Flex gap={3} flexWrap="wrap">
          <InputGroup flex="1" minW="200px">
            <Input
              placeholder={t("forms.patient.productDetails.batchNumberPlaceholder")}
              {...inputStyles}
              pr="40px"
              {...register(`${prefix}.batches.${bIdx}.batchNumber`, { required: t("forms.patient.productDetails.batchNumberRequired") })}
            />
            <InputRightElement height="100%" width="40px">
              <Popover placement="right" trigger="click">
                <PopoverTrigger>
                  <IconButton aria-label="Help with batch number" icon={<HiQuestionMarkCircle size="20px" />} variant="ghost" size="sm" color="gray.500" _hover={{ color: "gray.700", bg: "transparent" }} />
                </PopoverTrigger>
                <Portal>
                  <PopoverContent width="400px" shadow="lg">
                    <PopoverArrow />
                    <PopoverCloseButton />
                    <PopoverHeader fontWeight="600" fontSize="md" pb={3}>{t("forms.hcp.productDetails.batchNumberHelp")}</PopoverHeader>
                    <PopoverBody p={4}>
                      <Box borderRadius="md" overflow="hidden" bg="gray.50" border="1px solid" borderColor="gray.200" mb={3}>
                        <Image src={batchImg} alt={t("forms.hcp.productDetails.batchNumberFind")} w="full" h="auto" objectFit="cover" loading="lazy" />
                      </Box>
                      <Text fontSize="sm" color="gray.600">{t("forms.hcp.productDetails.batchNumberFind")}</Text>
                    </PopoverBody>
                  </PopoverContent>
                </Portal>
              </Popover>
            </InputRightElement>
          </InputGroup>
          <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`${prefix}.batches.${bIdx}.batchNumber`, unknown)}>{unknown}</Button>
        </Flex>
        <Text fontSize="xs" color="gray.500" mt={2}>{t("forms.hcp.productDetails.batchNumberDetails")}</Text>
      </FormControl>

      <FormControl mb={6}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.productDetails.expiryDateLabel")}</FormLabel>
        <Flex gap={3} flexWrap="wrap">
          <Input
            key={watch(`${prefix}.batches.${bIdx}.expiryDate`) === unknown ? "untouchable" : "selectable"}
            type={watch(`${prefix}.batches.${bIdx}.expiryDate`) === unknown ? "text" : "date"}
            placeholder={t("forms.patient.productDetails.expiryDatePlaceholder")}
            flex="1" minW="200px" {...inputStyles} {...register(`${prefix}.batches.${bIdx}.expiryDate`)}
          />
          <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`${prefix}.batches.${bIdx}.expiryDate`, unknown)}>{unknown}</Button>
        </Flex>
      </FormControl>

      <FormControl mb={6}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.hcp.productDetails.startDateStop")}</FormLabel>
        <Flex gap={3} flexWrap="wrap" align="center" mb={2}>
          <Input
            key={watch(`${prefix}.batches.${bIdx}.startDate`) === unknown ? "untouchable" : "selectable"}
            type={watch(`${prefix}.batches.${bIdx}.startDate`) === unknown ? "text" : "date"}
            placeholder={t("forms.patient.productDetails.startDatePlaceholder")}
            flex="1" minW="140px" {...inputStyles} {...register(`${prefix}.batches.${bIdx}.startDate`)}
          />
          <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`${prefix}.batches.${bIdx}.startDate`, unknown)}>{unknown}</Button>
        </Flex>
        <Flex gap={3} flexWrap="wrap" align="center">
          <Input
            key={[unknown, ongoing].includes(watch(`${prefix}.batches.${bIdx}.endDate`)) ? "untouchable" : "selectable"}
            type={[unknown, ongoing].includes(watch(`${prefix}.batches.${bIdx}.endDate`)) ? "text" : "date"}
            placeholder={t("forms.patient.productDetails.endDatePlaceholder")}
            flex="1" minW="140px" {...inputStyles} {...register(`${prefix}.batches.${bIdx}.endDate`)}
          />
          <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`${prefix}.batches.${bIdx}.endDate`, unknown)}>{unknown}</Button>
          <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`${prefix}.batches.${bIdx}.endDate`, ongoing)}>{ongoing}</Button>
        </Flex>
      </FormControl>

      <Flex gap={6} mb={6} flexWrap="wrap">
        <FormControl flex="1" minW="250px">
          <FormLabel fontWeight="500" color="gray.700">{t("forms.hcp.productDetails.doseFormLabel")}</FormLabel>
          <Select placeholder={t("forms.patient.common.selectOption")} {...inputStyles} {...register(`${prefix}.doseForm`)}>
            <option value="tablet">{t("forms.hcp.productDetails.doseForms.tablet")}</option>
            <option value="capsule">{t("forms.hcp.productDetails.doseForms.capsule")}</option>
            <option value="injection">{t("forms.hcp.productDetails.doseForms.injection")}</option>
            <option value="cream">{t("forms.hcp.productDetails.doseForms.cream")}</option>
            <option value="syrup">{t("forms.hcp.productDetails.doseForms.syrup")}</option>
            <option value="other">{t("forms.hcp.productDetails.doseForms.other")}</option>
          </Select>
        </FormControl>
        <FormControl flex="1" minW="250px">
          <FormLabel fontWeight="500" color="gray.700">{t("forms.hcp.productDetails.routeLabel")}</FormLabel>
          <Select placeholder={t("forms.patient.common.selectOption")} {...inputStyles} {...register(`${prefix}.route`)}>
            <option value="oral">{t("forms.hcp.productDetails.routes.oral")}</option>
            <option value="sublingual">{t("forms.hcp.productDetails.routes.sublingual")}</option>
            <option value="inhaled">{t("forms.hcp.productDetails.routes.inhaled")}</option>
            <option value="intramuscular">{t("forms.hcp.productDetails.routes.intramuscular")}</option>
            <option value="intravenous">{t("forms.hcp.productDetails.routes.intravenous")}</option>
            <option value="iv-infusion">{t("forms.hcp.productDetails.routes.iv-infusion")}</option>
            <option value="subcutaneous">{t("forms.hcp.productDetails.routes.subcutaneous")}</option>
            <option value="intradermal">{t("forms.hcp.productDetails.routes.intradermal")}</option>
            <option value="infusion">{t("forms.hcp.productDetails.routes.infusion")}</option>
            <option value="topical">{t("forms.hcp.productDetails.routes.topical")}</option>
            <option value="eye-drops">{t("forms.hcp.productDetails.routes.eye-drops")}</option>
            <option value="eye-cream">{t("forms.hcp.productDetails.routes.eye-cream")}</option>
            <option value="ear-drop">{t("forms.hcp.productDetails.routes.ear-drop")}</option>
            <option value="rectal">{t("forms.hcp.productDetails.routes.rectal")}</option>
            <option value="vaginal">{t("forms.hcp.productDetails.routes.vaginal")}</option>
            <option value="implant">{t("forms.hcp.productDetails.routes.implant")}</option>
            <option value="other">{t("forms.hcp.productDetails.routes.other")}</option>
            <option value="unknown">{t("forms.hcp.productDetails.routes.unknown")}</option>
          </Select>
        </FormControl>
      </Flex>

      <FormControl mb={8}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.productDetails.dosageLabel")}</FormLabel>
        <Input placeholder={t("forms.patient.productDetails.dosagePlaceholder")} {...inputStyles} {...register(`${prefix}.dosage`)} />
      </FormControl>

      <ProductImageUpload label={t("forms.patient.additionalDetails.attachmentsLabel")} onChange={(base64Array) => setValue(`${prefix}.images`, base64Array)} />
    </Box>
  );
}
