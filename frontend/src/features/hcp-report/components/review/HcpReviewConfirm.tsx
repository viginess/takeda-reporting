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
import { ReviewConfirmFooter } from '../../../patient-report/components/review/ReviewConfirmFooter';
import { ReviewAdditionalAccordionItem } from '../../../../shared/components/form/ReviewAdditionalAccordionItem';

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

interface HcpReviewConfirmProps {
  accordionIndex: number[];
  setAccordionIndex: (val: number[]) => void;
  agreedToTerms: boolean;
  setAgreedToTerms: (val: boolean) => void;
  captchaToken: string | null;
  setCaptchaToken: (val: string | null) => void;
  onBack?: () => void;
  primaryButtonStyles: any;
}

export function HcpReviewConfirm({
  accordionIndex,
  setAccordionIndex,
  agreedToTerms,
  setAgreedToTerms,
  captchaToken,
  setCaptchaToken,
  onBack,
}: HcpReviewConfirmProps) {
  const { t } = useTranslation();
  const { setStep } = useStepperContext();
  const { watch } = useFormContext();
  const formData = watch();

  return (
    <>
      <Heading as="h2" size="lg" mb={4} color="gray.800" fontWeight="600">
        {t('forms.hcp.reviewConfirm.title')}
      </Heading>
      <Flex justify="flex-end" mb={4}>
        <Button
          variant="ghost"
          size="sm"
          color="gray.600"
          onClick={() => setAccordionIndex([])}
        >
          {t('forms.hcp.reviewConfirm.hideAll')}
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
            <Text>{t('forms.hcp.reviewConfirm.sections.whoAreYou')}</Text>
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
              <Text color="gray.600">{t('forms.hcp.reviewConfirm.labels.iam')}</Text>
              <Text fontWeight="500">{t('forms.hcp.reviewConfirm.labels.hcp')}</Text>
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
            <Text>
              {t('forms.hcp.reviewConfirm.sections.productDetails')}{' '}
              {formData.products?.length > 1 && t('forms.hcp.reviewConfirm.sections.productsCount', { count: formData.products.length })}
            </Text>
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
                {formData.products.length > 1 && <SectionTitle>{t('forms.patient.additionalDetails.productIndex', { index: index + 1 })}</SectionTitle>}
                <ReviewRow label={t('forms.hcp.reviewConfirm.labels.productName')} value={v(p.productName)} />
                <ReviewRow label={t('forms.hcp.reviewConfirm.labels.condition')} value={v(p.conditions?.[0]?.name)} />
                <ReviewRow label={t('forms.hcp.reviewConfirm.labels.batchNumber')} value={v(p.batches?.[0]?.batchNumber)} />
                <ReviewRow label={t('forms.hcp.reviewConfirm.labels.doseForm')} value={v(p.doseForm)} />
                <ReviewRow label={t('forms.hcp.reviewConfirm.labels.route')} value={v(p.route)} />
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
            <Text>
              {t('forms.hcp.reviewConfirm.sections.eventDetails')}{' '}
              {formData.symptoms?.length > 1 && t('forms.hcp.reviewConfirm.sections.symptomsCount', { count: formData.symptoms.length })}
            </Text>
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
                {formData.symptoms.length > 1 && <SectionTitle>{t('forms.patient.eventDetails.symptomIndex', { index: index + 1 })}</SectionTitle>}
                <ReviewRow label={t('forms.hcp.reviewConfirm.labels.symptom')} value={v(s.name)} />
                <ReviewRow 
                  label={t('forms.hcp.reviewConfirm.labels.dates')} 
                  value={(s.eventStartDate || s.eventEndDate) ? `${s.eventStartDate || '?'} ${t('forms.patient.reviewConfirm.to', ' to ')} ${s.eventEndDate || t('forms.patient.common.ongoing')}` : '—'} 
                />
                <ReviewRow label={t('forms.hcp.reviewConfirm.labels.relationship')} value={v(s.relationship)} />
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
            <Text>{t('forms.hcp.reviewConfirm.sections.patientDetails')}</Text>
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
            <ReviewRow label={t('forms.hcp.reviewConfirm.labels.patientInitials')} value={v(formData.patientInitials)} />
            <ReviewRow label={t('forms.hcp.reviewConfirm.labels.ageDob')} value={v(formData.age || formData.dob)} />
            <ReviewRow label={t('forms.hcp.reviewConfirm.labels.sex')} value={v(formData.gender)} />
            <ReviewRow label={t('forms.hcp.reviewConfirm.labels.height')} value={v(formData.height)} />
            <ReviewRow label={t('forms.hcp.reviewConfirm.labels.weight')} value={v(formData.weight)} />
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
            <Text>{t('forms.hcp.reviewConfirm.sections.reporterInfo')}</Text>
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
            <ReviewRow label={t('forms.hcp.reviewConfirm.labels.name')} value={[v(formData.firstName), v(formData.lastName)].filter(x => x !== '—').join(' ') || '—'} />
            <ReviewRow label={t('forms.hcp.reviewConfirm.labels.institution')} value={v(formData.institution)} />
            <ReviewRow label={t('forms.hcp.reviewConfirm.labels.email')} value={v(formData.email)} />
            <ReviewRow label={t('forms.hcp.reviewConfirm.labels.phone')} value={v(formData.phone)} />
            <ReviewRow label={t('forms.hcp.reviewConfirm.labels.address')} value={[v(formData.address), v(formData.city), v(formData.state), v(formData.country)].filter(x => x !== '-').join(', ') || '-'} />
            <ReviewRow label={t('forms.hcp.reviewConfirm.labels.contactPermission')} value={v(formData.contactPermission)} />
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
