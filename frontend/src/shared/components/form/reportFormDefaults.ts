export const reportInputStyles = {
  size: "lg" as const,
  focusBorderColor: "#CE0037",
  borderColor: "gray.300",
  borderRadius: "lg",
  _hover: { borderColor: "gray.400" },
  _focusVisible: {
    borderColor: "#CE0037",
    boxShadow: "0 0 0 1px #CE0037",
  },
};

export const reportPrimaryButtonStyles = {
  bg: "#CE0037",
  color: "white",
  fontWeight: 600,
  borderRadius: "lg",
  _hover: { bg: "#E31C5F", transform: "translateY(-1px)", boxShadow: "md" },
  _active: { bg: "#B3002F", transform: "translateY(0)" },
};

const defaultCaptchaToken = () =>
  !import.meta.env.VITE_RECAPTCHA_SITE_KEY ? "bypass" : null;

export const getPatientDefaultValues = () => ({
  products: [
    {
      productName: "",
      manufacturerName: "",
      whodrugCode: "",
      condition: "",
      actionTaken: "",
      batches: [
        { batchNumber: "", expiryDate: "", startDate: "", endDate: "", dosage: "" },
      ],
    },
  ],
  symptoms: [
    {
      name: "",
      eventStartDate: "",
      eventEndDate: "",
      symptomTreated: "",
      treatment: "",
      seriousness: [],
      outcome: "",
    },
  ],
  patientDetails: {
    name: "",
    gender: "",
    initials: "",
    dob: "",
    ageValue: "",
    contactPermission: "",
    email: "",
  },
  hcpDetails: {
    contactPermission: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    institution: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  },
  otherMedications: [],
  medicalHistory: [],
  labTests: [],
  agreedToTerms: false,
  captchaToken: defaultCaptchaToken(),
});

export const getHcpDefaultValues = () => ({
  products: [
    {
      productName: "",
      manufacturerName: "",
      whodrugCode: "",
      condition: "",
      doseForm: "",
      route: "",
      batches: [
        { batchNumber: "", expiryDate: "", startDate: "", endDate: "", dosage: "" },
      ],
    },
  ],
  symptoms: [
    {
      name: "",
      eventStartDate: "",
      eventEndDate: "",
      symptomTreated: "",
      treatment: "",
      seriousness: [],
      outcome: "",
    },
  ],
  patientInitials: "",
  patientAge: "",
  patientDob: "",
  patientGender: "",
  patientReference: "",
  patientHeight: "",
  patientWeight: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  institution: "",
  address: "",
  city: "",
  state: "",
  zipCode: "",
  country: "",
  contactPermission: "",
  otherMedications: [],
  medicalHistory: [],
  labTests: [],
  agreedToTerms: false,
  captchaToken: defaultCaptchaToken(),
});

export const getFamilyDefaultValues = () => ({
  products: [
    {
      productName: "",
      condition: "",
      actionTaken: "",
      batches: [
        { batchNumber: "", expiryDate: "", startDate: "", endDate: "", dosage: "" },
      ],
    },
  ],
  symptoms: [
    {
      name: "",
      eventStartDate: "",
      eventEndDate: "",
      symptomTreated: "",
      treatment: "",
      seriousness: [],
      outcome: "",
    },
  ],
  otherMedications: [],
  medicalHistory: [],
  labTests: [],
  agreedToTerms: false,
  captchaToken: defaultCaptchaToken(),
});
