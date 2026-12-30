import { Box, Flex, Heading, Text, Link as ChakraLink, Image, HStack, Container, VStack, Divider, useToast, Alert, AlertIcon, AlertDescription } from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo.jpg';
import { useTranslation } from 'react-i18next';
import { ChevronLeft } from 'lucide-react';
import { useState, useRef } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { trpc } from '../../utils/config/trpc';
import { ContactFormFields, type ContactFormData } from './ContactFormFields';

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined;

const ContactPage = () => {
    const { t, i18n } = useTranslation();
    const isRTLValue = i18n.dir() === 'rtl';
    const toast = useToast();
    const recaptchaRef = useRef<ReCAPTCHA>(null);

    const [formData, setFormData] = useState<ContactFormData>({
        title: 'mr',
        firstName: '',
        lastName: '',
        email: '',
        country: '',
        inquiryType: 'general',
        message: ''
    });

    const [captchaToken, setCaptchaToken] = useState<string | null>(null);

    const submitContact = trpc.contact.submitContactForm.useMutation({
        onSuccess: () => {
            toast({
                title: "Inquiry Sent",
                description: "Thank you for your message. We will get back to you shortly.",
                status: "success",
                duration: 5000,
                isClosable: true,
                position: "top-right",
            });
            setFormData({
                title: 'mr',
                firstName: '',
                lastName: '',
                email: '',
                country: '',
                inquiryType: 'general',
                message: ''
            });
            setCaptchaToken(null);
            recaptchaRef.current?.reset();
        },
        onError: (err) => {
            toast({
                title: "Submission Failed",
                description: err.message || "Failed to send your message. Please try again later.",
                status: "error",
                duration: 5000,
                isClosable: true,
                position: "top-right",
            });
            setCaptchaToken(null);
            recaptchaRef.current?.reset();
        }
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (RECAPTCHA_SITE_KEY && !captchaToken) {
            toast({
                title: "Verification Required",
                description: "Please complete the reCAPTCHA verification before submitting.",
                status: "warning",
                duration: 4000,
                isClosable: true,
                position: "top-right",
            });
            return;
        }
        submitContact.mutate({ ...formData, captchaToken: captchaToken ?? undefined });
    };

    const handleChange = <K extends keyof ContactFormData>(field: K, value: ContactFormData[K]) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };


    return (
        <Flex direction="column" minH="100vh" bg="gray.50" fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif">
            {/* Header */}
            <Flex as="header" align="center" justify="space-between" px={{ base: 4, md: 12 }} py={5} bg="white" boxShadow="sm" borderBottom="1px solid" borderColor="gray.100">
                <Link to="/">
                    <Image src={logo} alt="Clin Solutions L.L.C." h={{ base: "32px", md: "48px" }} cursor="pointer" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))" />
                </Link>
                <HStack spacing={4}>
                    <ChakraLink as={Link} to="/" display="flex" alignItems="center" color="gray.600" _hover={{ color: '#CE0037' }}>
                        <ChevronLeft size={20} />
                        <Text ml={1} fontWeight="500" display={{ base: "none", sm: "block" }}>{t('common.back', 'Back to Home')}</Text>
                    </ChakraLink>
                </HStack>
            </Flex>

            {/* Main Content */}
            <Box flex="1" py={{ base: 4, md: 10 }} px={{ base: 2, md: 4 }}>
                <Container maxW="container.lg" bg="white" p={{ base: 6, md: 10 }} borderRadius="2xl" boxShadow="xl" dir={isRTLValue ? 'rtl' : 'ltr'}>
                    <VStack align="stretch" spacing={8}>
                        <VStack align="flex-start" spacing={2}>
                            <Heading as="h1" size="xl" color="#CE0037">Contact Us</Heading>
                            <Text color="gray.600" fontSize="lg">
                                How can we help you? Please choose the appropriate category for your inquiry.
                            </Text>
                        </VStack>

                        <Alert status="error" variant="left-accent" borderRadius="md" bg="red.50" borderColor="#CE0037">
                            <AlertIcon color="#CE0037" />
                            <AlertDescription fontSize="sm" color="gray.800">
                                <Text fontWeight="bold" display="inline">Emergency Reporting:</Text> If you wish to report a side effect or quality complaint, please select the **"Pharmacovigilance / Side Effect Report"** option under Inquiry Type for prioritized handling.
                            </AlertDescription>
                        </Alert>

                        <Divider />
                        
                        <ContactFormFields
                            formData={formData}
                            onChange={handleChange}
                            onSubmit={handleSubmit}
                            recaptchaSiteKey={RECAPTCHA_SITE_KEY}
                            recaptchaRef={recaptchaRef}
                            captchaToken={captchaToken}
                            onCaptchaChange={setCaptchaToken}
                            isSubmitting={submitContact.isPending}
                        />


                        <Divider mt={4} />
                        <Box color="gray.700" fontSize="sm">
                            <Text fontWeight="bold">Corporate Office:</Text>
                            <Text>Clin Solutions L.L.C.</Text>
                            <Text>Email: aereporting@viginess.com</Text>
                        </Box>
                    </VStack>
                </Container>
            </Box>

            {/* Footer */}
            <Box as="footer" py={5} px={6} textAlign="center" fontSize="sm" color="gray.600" bg="white" borderTop="1px solid" borderColor="gray.200">
                <Text>{t('welcome.footer', '© 2026 Clin Solutions L.L.C. All rights reserved.')}</Text>
            </Box>
        </Flex>
    );
};

export default ContactPage;
