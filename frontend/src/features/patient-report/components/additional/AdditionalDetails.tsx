import {
  FormControl,
  FormLabel,
  Heading,
  Text,
  Textarea,
} from '@chakra-ui/react';
import { useFormContext, useFieldArray } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ProductImageUpload } from '../../../../shared/components/upload/ProductImageUpload';
import { MedicalHistorySection } from './MedicalHistorySection';
import { LabTestsSection } from './LabTestsSection';
import { OtherMedicationsSection } from '../../../../shared/components/form/OtherMedicationsSection';

interface AdditionalDetailsProps {
  inputStyles: any;
  takingOtherMeds: string;
  setTakingOtherMeds: (val: string) => void;
  hasRelevantHistory: string;
  setHasRelevantHistory: (val: string) => void;
  labTestsPerformed: string;
  setLabTestsPerformed: (val: string) => void;
  additionalDetails: string;
  setAdditionalDetails: (val: string) => void;
}

export function AdditionalDetails({
  inputStyles,
  takingOtherMeds,
  setTakingOtherMeds,
  hasRelevantHistory,
  setHasRelevantHistory,
  labTestsPerformed,
  setLabTestsPerformed,
  additionalDetails,
  setAdditionalDetails,
}: AdditionalDetailsProps) {
  const { t } = useTranslation();
  const { setValue, control, watch } = useFormContext();

  const {
    fields: otherMedFields,
    append: appendOtherMed,
  } = useFieldArray({
    control,
    name: 'otherMedications',
  });

  const {
    fields: historyFields,
    append: appendHistory,
  } = useFieldArray({
    control,
    name: 'medicalHistory',
  });

  const {
    fields: labTestFields,
    append: appendLabTest,
  } = useFieldArray({
    control,
    name: 'labTests',
  });

  // Initialize field arrays if empty when section is visible
  if (takingOtherMeds === 'yes' && otherMedFields.length === 0) {
    appendOtherMed({ product: '', condition: '' });
  }
  if (hasRelevantHistory === 'yes' && historyFields.length === 0) {
    appendHistory({ conditionName: '' });
  }
  if (labTestsPerformed === 'yes' && labTestFields.length === 0) {
    appendLabTest({ testName: '' });
  }

  return (
    <>
      <Heading as="h2" size="lg" mb={2} color="gray.800" fontWeight="600">
        {t('forms.patient.additionalDetails.title')}
      </Heading>

      <ProductImageUpload
        label={t('forms.patient.additionalDetails.attachmentsLabel')}
        onChange={(base64Array) => setValue('attachments', base64Array)}
      />

      <OtherMedicationsSection
        inputStyles={inputStyles}
        takingOtherMeds={takingOtherMeds}
        setTakingOtherMeds={setTakingOtherMeds}
        questionLabel={t('forms.patient.additionalDetails.otherMedsLabel')}
        productLabel={t('forms.patient.productDetails.productNameLabel')}
        datesLabel={t('forms.patient.additionalDetails.historyDatesLabel')}
        addButtonLabel={t('forms.patient.additionalDetails.addAnotherMed')}
      />

      <MedicalHistorySection
        inputStyles={inputStyles}
        hasRelevantHistory={hasRelevantHistory}
        setHasRelevantHistory={setHasRelevantHistory}
      />

      <LabTestsSection
        inputStyles={inputStyles}
        labTestsPerformed={labTestsPerformed}
        setLabTestsPerformed={setLabTestsPerformed}
      />

      <FormControl mb={8}>
        <FormLabel fontWeight="500" color="gray.700">
          {t('forms.patient.additionalDetails.anythingElseLabel')}
        </FormLabel>
        <Textarea
          placeholder={t('forms.patient.additionalDetails.anythingElsePlaceholder')}
          rows={5}
          maxLength={10000}
          value={watch('additionalDetails') ?? additionalDetails}
          onChange={(e) => {
            setAdditionalDetails(e.target.value);
            setValue('additionalDetails', e.target.value);
          }}
          {...inputStyles}
        />
        <Text fontSize="xs" color="gray.500" mt={1}>
          {additionalDetails.length}/10000
        </Text>
      </FormControl>
    </>
  );
}
