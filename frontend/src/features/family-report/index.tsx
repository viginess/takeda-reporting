import { Box, Flex, useToast } from '@chakra-ui/react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { FormLayout, FormStepper, StepsCompleted } from '@saas-ui/react';
import { StepForm } from '@saas-ui/forms';
import { zodResolver } from '@hookform/resolvers/zod';
import { createFamilySchema } from '../../../../backend/src/modules/family/family.validation';

import { PatientDetails } from '../patient-report/components/personal/PatientDetails';
import { ReporterDetails } from '../patient-report/components/personal/ReporterDetails';
import { AdditionalDetails } from '../patient-report/components/additional/AdditionalDetails';
import { FamilyReviewConfirm } from './components/FamilyReviewConfirm';
import { SuccessStep } from '../../shared/components/common/SuccessStep';
import { useState } from 'react';
import { useReportWizardState, ReportWizardProvider } from '../../shared/context/ReportWizardContext';
import { trpc } from '../../utils/config/trpc';
import { calculateSeverity } from '../../utils/common/severity';
import { FamilyProductStep as ProductStep, FamilyEventStep as EventStep } from './components/FamilyFormSteps';
import { ReportFormFooter, ReportFormHeader, ReportFormNavigation } from '../../shared/components/form/ReportFormChrome';
import {
  getFamilyDefaultValues,
  reportInputStyles as inputStyles,
  reportPrimaryButtonStyles as primaryButtonStyles,
} from '../../shared/components/form/reportFormDefaults';

type FamilyFormProps = {
  onBack?: () => void;
  countryCode?: string;
  languageCode?: string;
};

function FamilyForm({ onBack, countryCode, languageCode }: FamilyFormProps) {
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
  const [accordionIndex, setAccordionIndex] = useState<number[]>([0, 1, 2, 3]);
  const [ageType, setAgeType] = useState<'dob' | 'age' | ''>('');
  const [submittedId, setSubmittedId] = useState<string | undefined>();
  const toast = useToast();

  const createFamilyReport = trpc.family.create.useMutation({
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
          title: t('common.error', 'Validation Error'),
          description: t('forms.family.reviewConfirm.bothRequired', 'Please confirm you are not a robot and agree to the terms to submit.'),
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
        throw new Error('Validation failed');
      }

      const payload = {
        ...params,
        symptoms: params.symptoms?.map((s: any) => ({
          ...s,
          seriousness: Array.isArray(s.seriousness) ? s.seriousness.join(', ') : s.seriousness,
        })) ?? [],
        patientDetails: {
          ...params.patientDetails,
          contactPermission: contactPermission || undefined,
          ageValue: params.patientDetails?.ageValue ? Number(params.patientDetails.ageValue) : undefined,
        },
        hcpDetails: {
          ...params.hcpDetails,
          contactPermission: hcpContactPermission || undefined,
        },
        takingOtherMeds: takingOtherMeds || undefined,
        hasRelevantHistory: hasRelevantHistory || undefined,
        labTestsPerformed: labTestsPerformed || undefined,
        additionalDetails: additionalDetails || undefined,
        agreedToTerms: params.agreedToTerms,
        captchaToken: params.captchaToken,
        senderTimezoneOffset: new Date().getTimezoneOffset(),
        countryCode: countryCode,
        reporterType: "family",
        submissionLanguage: languageCode || "en",
        status: 'new',
        severity: calculateSeverity(params.symptoms),
      };

      const result = await createFamilyReport.mutateAsync(payload);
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
        <title>{t('forms.family.title')} | Clin Solutions L.L.C. Pharmaceuticals</title>
        <meta name="description" content="Report adverse events observed in family members or others. Help ensure drug safety for everyone." />
      </Helmet>
      <ReportFormHeader title={t('forms.family.title')} onBack={onBack} />

      <Flex flex="1" justify="center" px={{ base: 2, sm: 4, md: 4 }} py={{ base: 4, md: 8 }}>
        <Box maxW="800px" w="full" bg="white" borderRadius="xl" boxShadow="md" p={{ base: 4, sm: 6, md: 10 }}>
          <StepForm
            resolver={zodResolver(createFamilySchema) as any}
            onSubmit={onSubmit}
            onError={(err) => console.error('Form validation failed:', err)}
            defaultValues={getFamilyDefaultValues()}
          >
            {({ FormStep }) => (
              <FormLayout spacing={8}>
                <FormStepper colorScheme="red" mb={10} size={{ base: "sm", md: "md" }}>
                  <FormStep name="product" title={t('forms.family.steps.product')}>
                    <ProductStep inputStyles={inputStyles} />
                  </FormStep>

                  <FormStep name="event" title={t('forms.family.steps.event')}>
                    <EventStep
                      inputStyles={inputStyles}
                      symptomTreated={symptomTreated}
                      setSymptomTreated={setSymptomTreated}
                    />
                  </FormStep>

                  <FormStep name="patient" title={t('forms.family.steps.patient')}>
                    <Box mt={12}>
                      <PatientDetails
                        inputStyles={inputStyles}
                        ageType={ageType}
                        setAgeType={setAgeType}
                      />
                    </Box>
                  </FormStep>

                  <FormStep name="you" title={t('forms.family.steps.you')}>
                    <Box mt={12}>
                      <ReporterDetails
                        inputStyles={inputStyles}
                        contactPermission={contactPermission}
                        setContactPermission={setContactPermission}
                        hcpContactPermission={hcpContactPermission}
                        setHcpContactPermission={setHcpContactPermission}
                      />
                    </Box>
                  </FormStep>

                  <FormStep name="additional" title={t('forms.family.steps.additional')}>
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

                  <FormStep name="confirm" title={t('forms.family.steps.confirm')}>
                    <Box mt={12}>
                      <FamilyReviewConfirm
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

export default FamilyForm;


