import { Box, Flex, useToast } from "@chakra-ui/react";
import { Helmet } from "react-helmet-async";
import { FormLayout, FormStepper, StepsCompleted } from "@saas-ui/react";
import { StepForm } from "@saas-ui/forms";
import { zodResolver } from "@hookform/resolvers/zod";
import { createPatientSchema } from "../../../../backend/src/modules/patient/patient.validation";

import { PersonalDetails } from "./components/personal/PersonalDetails";
import { AdditionalDetails } from "./components/additional/AdditionalDetails";
import { ReviewConfirm } from "./components/review/ReviewConfirm";
import { SuccessStep } from "../../shared/components/common/SuccessStep";
import { useState } from "react";
import { useReportWizardState, ReportWizardProvider } from "../../shared/context/ReportWizardContext";

import { trpc } from "../../utils/config/trpc";
import { calculateSeverity } from "../../utils/common/severity";
import { useTranslation } from "react-i18next";
import { ProductStep, EventStep } from "./components/steps/PatientFormSteps";
import { ReportFormFooter, ReportFormHeader, ReportFormNavigation } from "../../shared/components/form/ReportFormChrome";
import {
  getPatientDefaultValues,
  reportInputStyles as inputStyles,
  reportPrimaryButtonStyles as primaryButtonStyles,
} from "../../shared/components/form/reportFormDefaults";

type PatientFormProps = {
  onBack?: () => void;
  countryCode?: string;
  languageCode?: string;
};

function PatientForm({ onBack, countryCode, languageCode }: PatientFormProps) {
  const { t } = useTranslation();
  const wizard = useReportWizardState();
  const {
    additionalDetails,
    agreedToTerms,
    contactPermission,
    hcpContactPermission,
    symptomTreated,
    takingOtherMeds,
    hasRelevantHistory,
    labTestsPerformed,
  } = wizard.state;
  const {
    setAdditionalDetails,
    setAgreedToTerms,
    setContactPermission,
    setHcpContactPermission,
    setSymptomTreated,
    setTakingOtherMeds,
    setHasRelevantHistory,
    setLabTestsPerformed,
  } = wizard;

  const [captchaToken, setCaptchaToken] = useState<string | null>(
    !import.meta.env.VITE_RECAPTCHA_SITE_KEY ? 'bypass' : null
  );
  const [reportId, setReportId] = useState<string | undefined>(undefined);
  const [accordionIndex, setAccordionIndex] = useState<number[]>([0, 1, 2, 3]);
  const [ageType, setAgeType] = useState<"dob" | "age" | "">("");

  const toast = useToast();
  const createPatient = trpc.patient.create.useMutation({
    onSuccess() {
      toast({
        title: t("success.title", "Report Submitted Successfully"),
        description: t(
          "success.description",
          "Your report has been successfully submitted."
        ),
        status: "success",
        duration: 5000,
        isClosable: true,
      });
    },
    onError(err) {
      toast({
        title: t("common.error"),
        description:
          err.message ||
          t("errors.submissionFailed", "Submission failed. Please try again."),
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    },
  });

  const onSubmit = async (params: any) => {
    if (!params.captchaToken || !params.agreedToTerms) {
      toast({
        title: t("common.error", "Validation Error"),
        description: t(
          "forms.patient.reviewConfirm.bothRequired",
          "Please confirm you are not a robot and agree to the terms."
        ),
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      throw new Error("Validation failed");
    }

    const result = await createPatient.mutateAsync({
      severity: calculateSeverity(params.symptoms),
      products: params.products ?? [],
      symptoms:
        params.symptoms?.map((s: any) => ({
          ...s,
          seriousness: Array.isArray(s.seriousness)
            ? s.seriousness.join(", ")
            : s.seriousness,
        })) ?? [],
      patientDetails: {
        ...params.patientDetails,
        contactPermission: contactPermission || undefined,
        ageValue: params.patientDetails?.ageValue
          ? Number(params.patientDetails.ageValue)
          : undefined,
      },
      hcpDetails: {
        ...params.hcpDetails,
        contactPermission: hcpContactPermission || undefined,
      },
      takingOtherMeds: takingOtherMeds || undefined,
      otherMedications: params.otherMedications ?? [],
      hasRelevantHistory: hasRelevantHistory || undefined,
      medicalHistory: params.medicalHistory ?? [],
      labTestsPerformed: labTestsPerformed || undefined,
      labTests: params.labTests ?? [],
      additionalDetails: additionalDetails || undefined,
      attachments: params.attachments ?? [],
      agreedToTerms: params.agreedToTerms,
      captchaToken: params.captchaToken,
      reporterType: "patient",
      senderTimezoneOffset: new Date().getTimezoneOffset(),
      countryCode: countryCode,
      submissionLanguage: languageCode || "en",
      status: "new",
    });

    if (result?.data?.id) setReportId(result.data.referenceId || result.data.id);
  };

  return (
    <ReportWizardProvider value={wizard}>
    <Flex direction="column" minH="100vh" bg="gray.50" color="gray.800" w="full">
      <Helmet>
        <title>{t("forms.patient.title")} | Clin Solutions L.L.C. Pharmaceuticals</title>
        <meta name="description" content="Submit a patient adverse event report securely. Help improve drug safety by reporting side effects." />
      </Helmet>
      <ReportFormHeader title={t("forms.patient.title")} onBack={onBack} />

      <Flex
        flex="1"
        justify="center"
        px={{ base: 2, sm: 4, md: 4 }}
        py={{ base: 4, md: 8 }}
      >
        <Box
          maxW="800px"
          w="full"
          bg="white"
          borderRadius="xl"
          boxShadow="md"
          p={{ base: 4, sm: 6, md: 10 }}
        >
          <StepForm
            resolver={zodResolver(createPatientSchema) as any}
            onSubmit={onSubmit}
            defaultValues={getPatientDefaultValues()}
          >
            {({ FormStep }) => (
              <FormLayout spacing={8}>
                <FormStepper
                  colorScheme="red"
                  mb={10}
                  size={{ base: "sm", md: "md" }}
                >
                  <FormStep
                    name="product"
                    title={t("forms.patient.steps.product")}
                  >
                    <ProductStep inputStyles={inputStyles} />
                  </FormStep>

                  <FormStep name="event" title={t("forms.patient.steps.event")}>
                    <EventStep
                      inputStyles={inputStyles}
                      symptomTreated={symptomTreated}
                      setSymptomTreated={setSymptomTreated}
                    />
                  </FormStep>

                  <FormStep
                    name="personal"
                    title={t("forms.patient.steps.you")}
                  >
                    <Box mt={12}>
                      <PersonalDetails
                        inputStyles={inputStyles}
                        ageType={ageType}
                        setAgeType={setAgeType}
                        contactPermission={contactPermission}
                        setContactPermission={setContactPermission}
                        hcpContactPermission={hcpContactPermission}
                        setHcpContactPermission={setHcpContactPermission}
                      />
                    </Box>
                  </FormStep>

                  <FormStep
                    name="additional"
                    title={t("forms.patient.steps.additional")}
                  >
                    <Box mt={12}>
                      <AdditionalDetails
                        inputStyles={inputStyles}
                        takingOtherMeds={takingOtherMeds}
                        setTakingOtherMeds={setTakingOtherMeds}
                        hasRelevantHistory={hasRelevantHistory}
                        setHasRelevantHistory={setHasRelevantHistory}
                        labTestsPerformed={labTestsPerformed}
                        setLabTestsPerformed={setLabTestsPerformed}
                        additionalDetails={additionalDetails}
                        setAdditionalDetails={setAdditionalDetails}
                      />
                    </Box>
                  </FormStep>

                  <FormStep
                    name="confirm"
                    title={t("forms.patient.steps.confirm")}
                  >
                    <Box mt={12}>
                      <ReviewConfirm
                        accordionIndex={accordionIndex}
                        setAccordionIndex={setAccordionIndex}
                        agreedToTerms={agreedToTerms}
                        setAgreedToTerms={setAgreedToTerms}
                        captchaToken={captchaToken}
                        setCaptchaToken={setCaptchaToken}
                        onBack={onBack}
                        primaryButtonStyles={primaryButtonStyles}
                      />
                    </Box>
                  </FormStep>

                  <StepsCompleted>
                    <SuccessStep
                      reportId={reportId}
                      onSubmitAnother={() => window.location.reload()}
                    />
                  </StepsCompleted>
                </FormStepper>

                <ReportFormNavigation primaryButtonStyles={primaryButtonStyles} />
              </FormLayout>
            )}
          </StepForm>
        </Box>
      </Flex>

      <ReportFormFooter footerText={t("welcome.footer")} />
    </Flex>
    </ReportWizardProvider>
  );
}

export default PatientForm;
