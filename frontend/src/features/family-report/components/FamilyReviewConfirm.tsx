import {
  Heading,
  Flex,
  Button,
  Text,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  Box,
} from '@chakra-ui/react';
import { useStepperContext } from '@saas-ui/react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Pencil } from 'lucide-react';
import { ReviewConfirmFooter } from '../../patient-report/components/review/ReviewConfirmFooter';
import { ReviewAdditionalAccordionItem } from '../../../shared/components/form/ReviewAdditionalAccordionItem';

interface ReviewRowProps {
  label: string;
  value: string;
}

function ReviewRow({ label, value }: ReviewRowProps) {
  return (
    <Flex
      justify="space-between"
      py={2}
      borderBottom="1px solid"
      borderColor="gray.100"
      align="flex-start"
      gap={4}
    >
      <Text color="gray.600" fontSize="sm" flex="1" textAlign="start">
        {label}
      </Text>
      <Text fontWeight="500" fontSize="sm" textAlign="end">
        {value || '-'}
      </Text>
    </Flex>
  );
}

const v = (value: string | undefined | null) => value || '-';

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <Text fontWeight="600" mt={4} mb={2} color="gray.700" fontSize="md" borderBottom="1px solid" borderColor="gray.100" pb={1}>
    {children}
  </Text>
);

interface FamilyReviewConfirmProps {
  accordionIndex: number[];
  setAccordionIndex: (val: number[]) => void;
  agreedToTerms: boolean;
  setAgreedToTerms: (val: boolean) => void;
  captchaToken: string | null;
  setCaptchaToken: (val: string | null) => void;
  onBack?: () => void;
  primaryButtonStyles: any;
}

export function FamilyReviewConfirm({
  accordionIndex,
  setAccordionIndex,
  agreedToTerms,
  setAgreedToTerms,
  captchaToken,
  setCaptchaToken,
  onBack,
}: FamilyReviewConfirmProps) {
  const { t } = useTranslation();
  const { setStep } = useStepperContext();
  const { watch } = useFormContext();
  const formData = watch();

  const patient = formData.patientDetails || {};
  const you = formData.hcpDetails || {};

  return (
    <>
      <Heading as="h2" size="lg" mb={4} color="gray.800" fontWeight="600">
        {t('forms.patient.reviewConfirm.title')}
      </Heading>
      <Flex justify="flex-end" mb={4}>
        <Button
          variant="ghost"
          size="sm"
          color="gray.600"
          onClick={() => setAccordionIndex([])}
        >
          {t('forms.patient.reviewConfirm.hideAll')}
        </Button>
      </Flex>

      <Accordion
        allowMultiple
        index={accordionIndex}
        onChange={(expanded) =>
          setAccordionIndex(Array.isArray(expanded) ? expanded : [expanded])
        }
        borderWidth="1px"
        borderColor="gray.200"
        borderRadius="lg"
        overflow="hidden"
        mb={6}
      >
        <AccordionItem>
          <AccordionButton
            as="div"
            fontWeight="600"
            color="gray.800"
            _expanded={{ bg: 'gray.50' }}
            justifyContent="space-between"
          >
            <Text>{t('forms.shared.reviewConfirm.whoAreYouTitle')}</Text>
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<Pencil size={14} />}
              onClick={(e) => {
                e.stopPropagation();
                onBack?.();
              }}
            >
              {t('forms.patient.common.edit')}
            </Button>
          </AccordionButton>
          <AccordionPanel pb={4} bg="white">
            <Flex justify="space-between" py={2} borderBottom="1px solid" borderColor="gray.100">
              <Text color="gray.600">{t('forms.shared.reviewConfirm.iAmLabel')}</Text>
              <Text fontWeight="500">{t('welcome.roles.family')}</Text>
            </Flex>
          </AccordionPanel>
        </AccordionItem>

        <AccordionItem>
          <AccordionButton
            as="div"
            fontWeight="600"
            color="gray.800"
            _expanded={{ bg: 'gray.50' }}
            justifyContent="space-between"
          >
            <Text>{t('forms.patient.productDetails.title')}</Text>
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<Pencil size={14} />}
              onClick={(e) => {
                e.stopPropagation();
                setStep('product');
              }}
            >
              {t('forms.patient.common.edit')}
            </Button>
          </AccordionButton>
          <AccordionPanel pb={4} bg="white">
            {(formData.products || []).map((p: any, index: number) => (
              <Box key={index} mb={index < formData.products.length - 1 ? 6 : 0}>
                {formData.products.length > 1 && <SectionTitle>{t('forms.patient.reviewConfirm.productNum', { num: index + 1 })}</SectionTitle>}
                <ReviewRow label={t('forms.patient.productDetails.productNameLabel')} value={v(p.productName)} />
                <ReviewRow label={t('forms.patient.productDetails.conditionLabel')} value={v(p.conditions?.[0]?.name)} />
                <ReviewRow label={t('forms.patient.productDetails.batchLotNumberLabel')} value={v(p.batches?.[0]?.batchNumber)} />
                <ReviewRow label={t('forms.patient.productDetails.expiryDateLabel')} value={v(p.batches?.[0]?.expiryDate)} />
                <ReviewRow label={t('forms.patient.productDetails.startDateLabel')} value={v(p.batches?.[0]?.startDate)} />
                <ReviewRow label={t('forms.patient.productDetails.endDateLabel')} value={v(p.batches?.[0]?.endDate)} />
              </Box>
            ))}
          </AccordionPanel>
        </AccordionItem>

        <AccordionItem>
          <AccordionButton
            as="div"
            fontWeight="600"
            color="gray.800"
            _expanded={{ bg: 'gray.50' }}
            justifyContent="space-between"
          >
            <Text>{t('forms.patient.eventDetails.title')}</Text>
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<Pencil size={14} />}
              onClick={(e) => {
                e.stopPropagation();
                setStep('event');
              }}
            >
              {t('forms.patient.common.edit')}
            </Button>
          </AccordionButton>
          <AccordionPanel pb={4} bg="white">
            {(formData.symptoms || []).map((s: any, index: number) => (
              <Box key={index} mb={index < formData.symptoms.length - 1 ? 6 : 0}>
                {formData.symptoms.length > 1 && <SectionTitle>{t('forms.patient.eventDetails.symptomIndex', { num: index + 1 })}</SectionTitle>}
                <ReviewRow label={t('forms.patient.eventDetails.symptomLabel')} value={v(s.name)} />
                <ReviewRow label={t('forms.patient.eventDetails.startDateLabel')} value={v(s.eventStartDate)} />
                <ReviewRow label={t('forms.patient.eventDetails.endDateLabel')} value={v(s.eventEndDate)} />
                <ReviewRow label={t('forms.patient.eventDetails.treatedLabel')} value={v(s.symptomTreated)} />
              </Box>
            ))}
          </AccordionPanel>
        </AccordionItem>

        <AccordionItem>
          <AccordionButton
            as="div"
            fontWeight="600"
            color="gray.800"
            _expanded={{ bg: 'gray.50' }}
            justifyContent="space-between"
          >
            <Text>{t('forms.patient.personalDetails.title')}</Text>
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<Pencil size={14} />}
              onClick={(e) => {
                e.stopPropagation();
                setStep('patient');
              }}
            >
              {t('forms.patient.common.edit')}
            </Button>
          </AccordionButton>
          <AccordionPanel pb={4} bg="white">
            <ReviewRow label={t('forms.patient.personalDetails.initialsLabel')} value={v(patient.initials)} />
            <ReviewRow label={t('forms.patient.reviewConfirm.ageDob')} value={v(patient.ageValue || patient.dob)} />
            <ReviewRow label={t('forms.patient.personalDetails.sexLabel')} value={v(patient.gender)} />
          </AccordionPanel>
        </AccordionItem>

        <AccordionItem>
          <AccordionButton
            as="div"
            fontWeight="600"
            color="gray.800"
            _expanded={{ bg: 'gray.50' }}
            justifyContent="space-between"
          >
            <Text>{t('forms.patient.personalDetails.reporterTitle')}</Text>
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<Pencil size={14} />}
              onClick={(e) => {
                e.stopPropagation();
                setStep('you');
              }}
            >
              {t('forms.patient.common.edit')}
            </Button>
          </AccordionButton>
          <AccordionPanel pb={4} bg="white">
            <ReviewRow label={t('forms.patient.personalDetails.contactPermissionLabel')} value={v(you.contactPermission)} />
            <Text fontWeight="600" mt={3} mb={2} color="gray.700">
              {t('forms.patient.personalDetails.contactInfoTitle')}
            </Text>
            <ReviewRow label={t('forms.patient.personalDetails.nameLabel')} value={[v(you.firstName), v(you.lastName)].filter(x => x !== '-').join(' ') || '-'} />
            <ReviewRow label={t('forms.patient.personalDetails.emailLabel')} value={v(you.email)} />
            <ReviewRow label={t('forms.patient.personalDetails.phoneLabel')} value={v(you.phone)} />
          </AccordionPanel>
        </AccordionItem>

        <ReviewAdditionalAccordionItem formData={formData} onEdit={() => setStep('additional')} />
      </Accordion>

      <ReviewConfirmFooter
        agreedToTerms={agreedToTerms}
        setAgreedToTerms={setAgreedToTerms}
        captchaToken={captchaToken}
        setCaptchaToken={setCaptchaToken}
      />
    </>
  );
}
