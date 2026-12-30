import type { RefObject } from "react";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  HStack,
  Input,
  Select,
  SimpleGrid,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import ReCAPTCHA from "react-google-recaptcha";
import { countries } from "../../utils/common/countries";

export type InquiryType = "general" | "pv" | "career" | "privacy" | "technical";

export interface ContactFormData {
  title: string;
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  inquiryType: InquiryType;
  message: string;
}

interface ContactFormFieldsProps {
  formData: ContactFormData;
  onChange: <K extends keyof ContactFormData>(field: K, value: ContactFormData[K]) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  recaptchaSiteKey?: string;
  recaptchaRef: RefObject<ReCAPTCHA | null>;
  captchaToken: string | null;
  onCaptchaChange: (token: string | null) => void;
  isSubmitting: boolean;
}

export function ContactFormFields({
  formData,
  onChange,
  onSubmit,
  recaptchaSiteKey,
  recaptchaRef,
  captchaToken,
  onCaptchaChange,
  isSubmitting,
}: ContactFormFieldsProps) {
  return (
    <Box as="form" onSubmit={onSubmit}>
      <VStack spacing={6} align="stretch">
        <HStack spacing={4} flexWrap="wrap">
          <FormControl isRequired w={{ base: "full", md: "120px" }}>
            <FormLabel fontSize="sm" fontWeight="600">Title</FormLabel>
            <Select bg="white" borderColor="gray.300" value={formData.title} onChange={(e) => onChange("title", e.target.value)}>
              <option value="mr">Mr.</option>
              <option value="ms">Ms.</option>
              <option value="mx">Mx.</option>
              <option value="dr">Dr.</option>
              <option value="other">Other</option>
            </Select>
          </FormControl>
          <FormControl isRequired flex="1" minW="200px">
            <FormLabel fontSize="sm" fontWeight="600">First Name</FormLabel>
            <Input bg="white" borderColor="gray.300" placeholder="e.g. John" value={formData.firstName} onChange={(e) => onChange("firstName", e.target.value)} />
          </FormControl>
          <FormControl isRequired flex="1" minW="200px">
            <FormLabel fontSize="sm" fontWeight="600">Surname</FormLabel>
            <Input bg="white" borderColor="gray.300" placeholder="e.g. Doe" value={formData.lastName} onChange={(e) => onChange("lastName", e.target.value)} />
          </FormControl>
        </HStack>

        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
          <FormControl isRequired>
            <FormLabel fontSize="sm" fontWeight="600">Email Address</FormLabel>
            <Input bg="white" borderColor="gray.300" type="email" placeholder="john.doe@example.com" value={formData.email} onChange={(e) => onChange("email", e.target.value)} />
          </FormControl>
          <FormControl isRequired>
            <FormLabel fontSize="sm" fontWeight="600">Country / Region</FormLabel>
            <Select bg="white" borderColor="gray.300" placeholder="Select your country" value={formData.country} onChange={(e) => onChange("country", e.target.value)}>
              {countries.map((c) => (
                <option key={c.code} value={c.name}>{c.name}</option>
              ))}
            </Select>
          </FormControl>
        </SimpleGrid>

        <FormControl isRequired>
          <FormLabel fontSize="sm" fontWeight="600">Inquiry Type</FormLabel>
          <Select bg="white" borderColor="gray.300" fontWeight="500" value={formData.inquiryType} onChange={(e) => onChange("inquiryType", e.target.value as InquiryType)}>
            <option value="general">General Corporate Inquiry</option>
            <option value="pv">Pharmacovigilance / Side Effect Report</option>
            <option value="career">Job Applications / Careers</option>
            <option value="privacy">Privacy / Data Subject Request</option>
            <option value="technical">Technical Support</option>
          </Select>
        </FormControl>

        <FormControl isRequired>
          <FormLabel fontSize="sm" fontWeight="600">Message</FormLabel>
          <Textarea bg="white" borderColor="gray.300" placeholder="Please describe your inquiry in detail..." h="150px" value={formData.message} onChange={(e) => onChange("message", e.target.value)} />
        </FormControl>

        {recaptchaSiteKey && (
          <Box>
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={recaptchaSiteKey}
              onChange={(token) => onCaptchaChange(token)}
              onExpired={() => onCaptchaChange(null)}
            />
          </Box>
        )}

        <Button
          type="submit"
          bg="#CE0037"
          color="white"
          size="lg"
          _hover={{ bg: "#A3002C", transform: "translateY(-2px)", shadow: "xl" }}
          transition="all 0.3s"
          alignSelf={{ base: "stretch", md: "flex-start" }}
          px={12}
          fontWeight="bold"
          letterSpacing="wide"
          isLoading={isSubmitting}
          isDisabled={!!recaptchaSiteKey && !captchaToken}
        >
          SEND MESSAGE
        </Button>
      </VStack>
    </Box>
  );
}
