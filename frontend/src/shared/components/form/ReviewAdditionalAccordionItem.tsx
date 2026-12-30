import { AccordionButton, AccordionItem, AccordionPanel, Box, Button, Flex, Text } from "@chakra-ui/react";
import { Pencil } from "lucide-react";
import { useTranslation } from "react-i18next";

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <Flex justify="space-between" py={2} borderBottom="1px solid" borderColor="gray.100" align="flex-start" gap={4}>
      <Text color="gray.600" fontSize="sm" flex="1" textAlign="start">{label}</Text>
      <Text fontWeight="500" fontSize="sm" textAlign="end">{value || "-"}</Text>
    </Flex>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Text fontWeight="600" fontSize="sm" color="gray.700" mt={3} mb={1}>{children}</Text>;
}

const v = (val: string | undefined | null) => val || "-";
const arr = (val: string[] | undefined) => (val?.length ? val.join(", ") : "-");

export function ReviewAdditionalAccordionItem({
  formData,
  onEdit,
}: {
  formData: any;
  onEdit: () => void;
}) {
  const { t } = useTranslation();

  return (
    <AccordionItem>
      <AccordionButton as="div" fontWeight="600" color="gray.800" _expanded={{ bg: "gray.50" }} justifyContent="space-between">
        <Text>{t("forms.patient.additionalDetails.title")}</Text>
        <Button
          size="sm"
          variant="ghost"
          leftIcon={<Pencil size={14} />}
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
        >
          {t("forms.patient.common.edit")}
        </Button>
      </AccordionButton>
      <AccordionPanel pb={4} bg="white">
        {formData.otherMedications?.length > 0 ? (
          <>
            <SectionTitle>{t("forms.patient.reviewConfirm.otherMedsReviewTitle", { count: formData.otherMedications.length })}</SectionTitle>
            {formData.otherMedications.map((m: any, i: number) => (
              <Box key={i} mb={2}>
                <ReviewRow label={t("forms.patient.additionalDetails.medicationIndex", { index: i + 1 })} value={v(m?.product)} />
                <ReviewRow label={t("forms.patient.productDetails.conditionLabel")} value={v(m?.condition)} />
              </Box>
            ))}
          </>
        ) : (
          <ReviewRow label={t("forms.patient.additionalDetails.otherMedsLabel")} value={t("forms.patient.common.none")} />
        )}

        {formData.medicalHistory?.length > 0 ? (
          <>
            <SectionTitle>{t("forms.patient.reviewConfirm.medicalHistoryReviewTitle", { count: formData.medicalHistory.length })}</SectionTitle>
            {formData.medicalHistory.map((h: any, i: number) => (
              <Box key={i} mb={2}>
                <ReviewRow label={t("forms.patient.additionalDetails.historyIndex", { index: i + 1 })} value={v(h?.conditionName)} />
                {h?.info && <ReviewRow label={t("forms.patient.additionalDetails.historyInfoLabel")} value={v(h?.info)} />}
              </Box>
            ))}
          </>
        ) : (
          <ReviewRow label={t("forms.patient.additionalDetails.medicalHistoryLabel")} value={t("forms.patient.common.none")} />
        )}

        {formData.labTests?.length > 0 ? (
          <>
            <SectionTitle>{t("forms.patient.reviewConfirm.labTestsReviewTitle", { count: formData.labTests.length })}</SectionTitle>
            {formData.labTests.map((item: any, i: number) => (
              <Box key={i} mb={2}>
                <ReviewRow label={t("forms.patient.additionalDetails.testIndex", { index: i + 1 })} value={v(item?.testName)} />
                <ReviewRow label={t("forms.patient.additionalDetails.testResultLabel")} value={[v(item?.testQualifier), v(item?.testValue)].filter((x) => x !== "-").join(" ") || "-"} />
                {item?.outcome?.length > 0 && <ReviewRow label={t("forms.patient.additionalDetails.testOutcomeLabel")} value={arr(item?.outcome)} />}
                {item?.testComments && <ReviewRow label={t("forms.patient.additionalDetails.testCommentsLabel")} value={v(item?.testComments)} />}
              </Box>
            ))}
          </>
        ) : (
          <ReviewRow label={t("forms.patient.additionalDetails.labTestsLabel")} value={t("forms.patient.common.none")} />
        )}

        <SectionTitle>{t("forms.shared.reviewConfirm.otherInfoTitle")}</SectionTitle>
        <ReviewRow label={t("forms.shared.reviewConfirm.additionalDetailsLabel")} value={v(formData.additionalDetails)} />
        <ReviewRow
          label={t("forms.patient.additionalDetails.attachmentsLabel")}
          value={
            formData.attachments?.length
              ? t("forms.patient.reviewConfirm.filesUploaded", { count: formData.attachments.length })
              : t("forms.patient.common.none")
          }
        />
      </AccordionPanel>
    </AccordionItem>
  );
}
