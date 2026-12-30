import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputRightElement,
  Popover,
  PopoverArrow,
  PopoverBody,
  PopoverCloseButton,
  PopoverContent,
  PopoverHeader,
  PopoverTrigger,
  Portal,
  Text,
} from "@chakra-ui/react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { HiQuestionMarkCircle } from "react-icons/hi2";
import batchImg from "../../../../assets/batch.png";

interface ProductBatchItemProps {
  prefix: string;
  bIdx: number;
  inputStyles: any;
  onRemove?: () => void;
}

export function ProductBatchItem({ prefix, bIdx, inputStyles, onRemove }: ProductBatchItemProps) {
  const { t } = useTranslation();
  const { setValue, register, watch } = useFormContext();
  const expiryVal = watch(`${prefix}.batches.${bIdx}.expiryDate`);
  const startVal = watch(`${prefix}.batches.${bIdx}.startDate`);
  const endVal = watch(`${prefix}.batches.${bIdx}.endDate`);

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
        <FormLabel fontWeight="500" color="gray.700" mb={2}>
          {t("forms.patient.productDetails.batchLabel")}
        </FormLabel>
        <Flex gap={3} flexWrap="wrap">
          <InputGroup flex="1" minW="200px">
            <Input
              placeholder={t("forms.patient.productDetails.batchPlaceholder")}
              {...inputStyles}
              pr="40px"
              {...register(`${prefix}.batches.${bIdx}.batchNumber`)}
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
                    <PopoverHeader fontWeight="600" fontSize="md" pb={3}>
                      {t("forms.patient.productDetails.batchHelpTitle")}
                    </PopoverHeader>
                    <PopoverBody p={4}>
                      <Box borderRadius="md" overflow="hidden" bg="gray.50" border="1px solid" borderColor="gray.200" mb={3}>
                        <Image src={batchImg} alt="Example of where to find batch/lot number on packaging" w="full" h="auto" objectFit="cover" loading="lazy" />
                      </Box>
                      <Text fontSize="sm" color="gray.600">{t("forms.patient.productDetails.batchHelpBody")}</Text>
                    </PopoverBody>
                  </PopoverContent>
                </Portal>
              </Popover>
            </InputRightElement>
          </InputGroup>
          <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`${prefix}.batches.${bIdx}.batchNumber`, "Unknown")}>
            {t("forms.patient.common.unknown")}
          </Button>
        </Flex>
        <Text fontSize="xs" color="gray.500" mt={2}>{t("forms.patient.productDetails.batchHelpFooter")}</Text>
      </FormControl>

      <FormControl mb={6}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.productDetails.expiryLabel")}</FormLabel>
        <Flex gap={3} flexWrap="wrap">
          <Input
            key={expiryVal === "Unknown" ? "untouchable" : "selectable"}
            type={expiryVal === "Unknown" ? "text" : "date"}
            value={expiryVal === "Unknown" ? t("forms.patient.common.unknown") : expiryVal}
            placeholder={t("forms.patient.productDetails.expiryPlaceholder")}
            flex="1"
            minW="200px"
            {...inputStyles}
            {...register(`${prefix}.batches.${bIdx}.expiryDate`)}
          />
          <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`${prefix}.batches.${bIdx}.expiryDate`, "Unknown")}>
            {t("forms.patient.common.unknown")}
          </Button>
        </Flex>
      </FormControl>

      <FormControl mb={6}>
        <FormLabel fontWeight="500" color="gray.700">{t("forms.patient.productDetails.dateRangeLabel")}</FormLabel>
        <Flex gap={3} flexWrap="wrap" align="center" mb={2}>
          <Input
            key={startVal === "Unknown" ? "untouchable" : "selectable"}
            type={startVal === "Unknown" ? "text" : "date"}
            value={startVal === "Unknown" ? t("forms.patient.common.unknown") : startVal}
            placeholder={t("forms.patient.productDetails.startDatePlaceholder")}
            flex="1"
            minW="140px"
            {...inputStyles}
            {...register(`${prefix}.batches.${bIdx}.startDate`)}
          />
          <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`${prefix}.batches.${bIdx}.startDate`, "Unknown")}>
            {t("forms.patient.common.unknown")}
          </Button>
        </Flex>
        <Flex gap={3} flexWrap="wrap" align="center">
          <Input
            key={["Unknown", "Ongoing"].includes(endVal) ? "untouchable" : "selectable"}
            type={["Unknown", "Ongoing"].includes(endVal) ? "text" : "date"}
            value={endVal === "Unknown" ? t("forms.patient.common.unknown") : endVal === "Ongoing" ? t("forms.patient.common.ongoing") : endVal}
            placeholder={t("forms.patient.productDetails.endDatePlaceholder")}
            flex="1"
            minW="140px"
            {...inputStyles}
            {...register(`${prefix}.batches.${bIdx}.endDate`)}
          />
          <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`${prefix}.batches.${bIdx}.endDate`, "Unknown")}>
            {t("forms.patient.common.unknown")}
          </Button>
          <Button variant="outline" size="lg" borderColor="gray.300" onClick={() => setValue(`${prefix}.batches.${bIdx}.endDate`, "Ongoing")}>
            {t("forms.patient.common.ongoing")}
          </Button>
        </Flex>
      </FormControl>
    </Box>
  );
}
