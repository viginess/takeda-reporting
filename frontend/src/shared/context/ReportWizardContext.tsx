import { createContext, useContext, useReducer, useMemo, useCallback, type ReactNode } from "react";

export interface ReportWizardState {
  additionalDetails: string;
  agreedToTerms: boolean;
  contactPermission: string;
  hcpContactPermission: string;
  symptomTreated: string;
  takingOtherMeds: string;
  hasRelevantHistory: string;
  labTestsPerformed: string;
}

const initialWizardState: ReportWizardState = {
  additionalDetails: "",
  agreedToTerms: false,
  contactPermission: "",
  hcpContactPermission: "",
  symptomTreated: "",
  takingOtherMeds: "",
  hasRelevantHistory: "",
  labTestsPerformed: "",
};

type WizardAction = {
  type: "SET_FIELD";
  field: keyof ReportWizardState;
  value: any;
};

function wizardReducer(state: ReportWizardState, action: WizardAction): ReportWizardState {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
  }
}

export function useReportWizardState() {
  const [state, dispatch] = useReducer(wizardReducer, initialWizardState);

  const setField = useCallback(
    <K extends keyof ReportWizardState>(field: K) => (value: ReportWizardState[K]) =>
      dispatch({ type: "SET_FIELD", field, value }),
    []
  );

  return useMemo(
    () => ({
      state,
      setAdditionalDetails: setField("additionalDetails"),
      setAgreedToTerms: setField("agreedToTerms"),
      setContactPermission: setField("contactPermission"),
      setHcpContactPermission: setField("hcpContactPermission"),
      setSymptomTreated: setField("symptomTreated"),
      setTakingOtherMeds: setField("takingOtherMeds"),
      setHasRelevantHistory: setField("hasRelevantHistory"),
      setLabTestsPerformed: setField("labTestsPerformed"),
    }),
    [state, setField]
  );
}

type ReportWizardContextValue = ReturnType<typeof useReportWizardState>;

const ReportWizardContext = createContext<ReportWizardContextValue | null>(null);

export function ReportWizardProvider({
  value,
  children,
}: {
  value: ReportWizardContextValue;
  children: ReactNode;
}) {
  return <ReportWizardContext.Provider value={value}>{children}</ReportWizardContext.Provider>;
}

export function useReportWizardContext() {
  const ctx = useContext(ReportWizardContext);
  if (!ctx) throw new Error("useReportWizardContext must be used inside ReportWizardProvider");
  return ctx;
}
