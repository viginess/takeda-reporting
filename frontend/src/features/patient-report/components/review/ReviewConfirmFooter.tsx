import { Box, Checkbox, Flex, Link, Text } from "@chakra-ui/react";
import { AlertTriangle } from "lucide-react";
import ReCAPTCHA from "react-google-recaptcha";
import { useFormContext } from "react-hook-form";
import { Trans, useTranslation } from "react-i18next";

interface ReviewConfirmFooterProps {
  agreedToTerms: boolean;
  setAgreedToTerms: (val: boolean) => void;
  captchaToken: string | null;
  setCaptchaToken: (val: string | null) => void;
}

export function ReviewConfirmFooter({
  agreedToTerms,
  setAgreedToTerms,
  captchaToken,
  setCaptchaToken,
}: ReviewConfirmFooterProps) {
  const { t } = useTranslation();
  const { register, setValue } = useFormContext();

  return (
    <>
      <input type="hidden" {...register("captchaToken", { required: true, validate: (v: any) => !!v })} />
      {import.meta.env.VITE_RECAPTCHA_SITE_KEY ? (
        <Box mb={6}>
          <ReCAPTCHA
            sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
            onChange={(token) => {
              setCaptchaToken(token);
              setValue("captchaToken", token, { shouldValidate: true });
            }}
            onExpired={() => {
              setCaptchaToken(null);
              setValue("captchaToken", null, { shouldValidate: true });
            }}
          />
        </Box>
      ) : (
        <Box p={3} mb={6} borderRadius="md" bg="yellow.50" borderWidth="1px" borderColor="yellow.300">
          <Flex align="center" gap={2}>
            <AlertTriangle size={14} color="orange.600" />
            <Text fontSize="xs" color="yellow.700">
              reCAPTCHA site key missing. Add <strong>VITE_RECAPTCHA_SITE_KEY</strong> to <code>frontend/.env</code>
            </Text>
          </Flex>
        </Box>
      )}

      <Box mb={6} fontSize="sm" color="gray.600">
        <Checkbox
          colorScheme="red"
          isChecked={agreedToTerms}
          {...register("agreedToTerms", { required: true })}
          onChange={(e) => {
            setAgreedToTerms(e.target.checked);
            setValue("agreedToTerms", e.target.checked, { shouldValidate: true });
          }}
        >
          <Trans
            i18nKey="forms.patient.reviewConfirm.terms.agreeLabel"
            values={{
              privacy: t("forms.patient.reviewConfirm.terms.privacy"),
              terms: t("forms.patient.reviewConfirm.terms.terms"),
            }}
            components={{
              privacy: <Link href="/privacy-policy" isExternal color="#CE0037" textDecoration="underline" />,
              terms: <Link href="/terms-conditions" isExternal color="#CE0037" textDecoration="underline" />,
            }}
          />
        </Checkbox>
      </Box>

      {(!agreedToTerms || !captchaToken) && (
        <Text fontSize="xs" color="red.400" mb={2}>
          {!captchaToken && !agreedToTerms
            ? t("forms.patient.reviewConfirm.bothRequired")
            : !captchaToken
            ? t("forms.patient.reviewConfirm.captchaRobot")
            : t("forms.patient.reviewConfirm.termsAgreement")}
        </Text>
      )}
    </>
  );
}
