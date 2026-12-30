import { Box, Flex, useToast } from '@chakra-ui/react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { FormLayout, FormStepper, StepsCompleted } from '@saas-ui/react';
import { StepForm } from '@saas-ui/forms';
import { zodResolver } from '@hookform/resolvers/zod';
import { createHcpSchema } from '../../../../backend/src/modules/hcp/hcp.validation';

import { HcpPatientDetails } from './components/people/HcpPatientDetails';
import { HcpReporterDetails } from './components/people/HcpReporterDetails';
import { HcpAdditionalDetails } from './components/additional/HcpAdditionalDetails';
import { HcpReviewConfirm } from './components/review/HcpReviewConfirm';
import { SuccessStep } from '../../shared/components/common/SuccessStep';
import { useState } from 'react';
import { useReportWizardState, ReportWizardProvider } from '../../shared/context/ReportWizardContext';
import { trpc } from '../../utils/config/trpc';
import { calculateSeverity } from '../../utils/common/severity';
import { HcpProductStep as ProductStep, HcpEventStep as EventStep } from './components/steps/HcpFormSteps';
import { ReportFormFooter, ReportFormHeader, ReportFormNavigation } from '../../shared/components/form/ReportFormChrome';
import {
  getHcpDefaultValues,
  reportInputStyles as inputStyles,
  reportPrimaryButtonStyles as primaryButtonStyles,
} from '../../shared/components/form/reportFormDefaults';

type HcpFormProps = {
  onBack?: () => void;
  countryCode?: string;
  languageCode?: string;
};

function HcpForm({ onBack, countryCode, languageCode }: HcpFormProps) {
  const { t } = useTranslation();
  const wizard = useReportWizardState();
  const {
    additionalDetails,
    agreedToTerms,
    contactPermission,
    symptomTreated,
    takingOtherMeds,
    hasRelevantHistory,
    labTestsPerformed,
  } = wizard.state;
  const {
    setAdditionalDetails,
    setAgreedToTerms,
    setContactPermission,
    setSymptomTreated,
    setTakingOtherMeds,
    setHasRelevantHistory,
    setLabTestsPerformed,
  } = wizard;

  const [captchaToken, setCaptchaToken] = useState<string | null>(
    !import.meta.env.VITE_RECAPTCHA_SITE_KEY ? 'bypass' : null
  );
  const [accordionIndex, setAccordionIndex] = useState<number[]>([0, 1, 2, 3]);
  const [ageType, setAgeType] = useState<'dob' | 'age' | ''>('');
  const [submittedId, setSubmittedId] = useState<string | undefined>();
  const toast = useToast();

  const createHcpReport = trpc.hcp.create.useMutation({
    onSuccess() {
      toast({
        title: t("success.title", "Report Submitted Successfully"),
        description: t("success.description", "Your report has been successfully submitted."),
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
    },
    onError(err) {
      toast({
        title: t("common.error"),
        description: err.message || t("errors.submissionFailed", "Submission failed. Please try again."),
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    },
  });

  const onSubmit = async (params: any) => {
    try {
      if (!params.captchaToken || !params.agreedToTerms) {
        toast({
          title: t("common.error", 'Validation Error'),
          description: t("forms.hcp.reviewConfirm.bothRequired", 'Please confirm you are not a robot and agree to the terms to submit.'),
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
        throw new Error('Validation failed');
      }
      
      const payload = {
        ...params,
        severity: calculateSeverity(params.symptoms),
        symptoms: params.symptoms?.map((s: any) => ({
          ...s,
          seriousness: Array.isArray(s.seriousness) ? s.seriousness.join(', ') : s.seriousness,
        })) ?? [],
        patientDetails: {
          initials: params.patientInitials,
          dob: params.patientDob,
          age: params.patientAge ? Number(params.patientAge) : undefined,
          gender: params.patientGender,
          reference: params.patientReference,
          height: params.patientHeight,
          weight: params.patientWeight,
        },
        reporterDetails: {
          ...params.reporterDetails,
          contactPermission: contactPermission || params.reporterDetails?.contactPermission,
        },
        takingOtherMeds: takingOtherMeds || undefined,
        hasRelevantHistory: hasRelevantHistory || undefined,
        labTestsPerformed: labTestsPerformed || undefined,
        additionalDetails: additionalDetails || undefined,
        agreedToTerms: params.agreedToTerms,
        captchaToken: params.captchaToken,
        reporterType: "hcp",
        senderTimezoneOffset: new Date().getTimezoneOffset(),
        countryCode: countryCode,
        submissionLanguage: languageCode || "en",
        status: 'new',
      };

      const result = await createHcpReport.mutateAsync(payload);
      if (result?.data?.id) {
        setSubmittedId(result.data.referenceId || result.data.id);
      }
    } catch (error) {
      console.error('Failed to submit report:', error);
      throw error;
    }
  };

  return (
    <ReportWizardProvider value={wizard}>
    <Flex
      direction="column"
      minH="100vh"
      bg="gray.50"
      color="gray.800"
      fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
      w="full"
    >
      <Helmet>
        <title>{t('forms.hcp.title')} | Clin Solutions L.L.C. Pharmaceuticals</title>
        <meta name="description" content="Secure portal for healthcare professionals to report adverse events and patient safety observations." />
      </Helmet>
      <ReportFormHeader title={t('forms.hcp.title')} onBack={onBack} />

      <Flex flex="1" justify="center" px={{ base: 2, sm: 4, md: 4 }} py={{ base: 4, md: 8 }}>
        <Box maxW="800px" w="full" bg="white" borderRadius="xl" boxShadow="md" p={{ base: 4, sm: 6, md: 10 }}>
          <StepForm
            resolver={zodResolver(createHcpSchema) as any}
            onSubmit={onSubmit}
            onError={(err) => console.error('Form validation failed:', err)}
            defaultValues={getHcpDefaultValues()}
          >
            {({ FormStep }) => (
              <FormLayout spacing={8}>
                <FormStepper colorScheme="red" mb={10} size={{ base: "sm", md: "md" }}>
                  <FormStep name="product" title={t('forms.hcp.steps.product')}>
                    <ProductStep inputStyles={inputStyles} />
                  </FormStep>

                  <FormStep name="event" title={t('forms.hcp.steps.event')}>
                    <EventStep
                      inputStyles={inputStyles}
                      symptomTreated={symptomTreated}
                      setSymptomTreated={setSymptomTreated}
                    />
                  </FormStep>

                  <FormStep name="patient" title={t('forms.hcp.steps.patient')}>
                    <Box mt={12}>
                      <HcpPatientDetails
                        inputStyles={inputStyles}
                        ageType={ageType}
                        setAgeType={setAgeType}
                      />
                    </Box>
                  </FormStep>

                  <FormStep name="you" title={t('forms.hcp.steps.you')}>
                    <Box mt={12}>
                      <HcpReporterDetails
                        inputStyles={inputStyles}
                        contactPermission={contactPermission}
                        setContactPermission={setContactPermission}
                      />
                    </Box>
                  </FormStep>

                  <FormStep name="additional" title={t('forms.hcp.steps.additional')}>
                    <Box mt={12}>
                      <HcpAdditionalDetails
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

                  <FormStep name="confirm" title={t('forms.hcp.steps.confirm')}>
                    <Box mt={12}>
                      <HcpReviewConfirm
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
                        reportId={submittedId}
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

      <ReportFormFooter footerText={t('welcome.footer')} />
    </Flex>
    </ReportWizardProvider>
  );
}

export default HcpForm;

