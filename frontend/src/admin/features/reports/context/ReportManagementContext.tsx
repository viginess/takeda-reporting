import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Report, Status, Severity } from "../types";

export interface ReportPageState {
  search: string;
  filterStatus: string;
  filterType: string;
  selectedReport: Report | null;
  selectedReportIds: string[];
  mode: "view" | "edit";
  editData: { status: Status | ""; severity: Severity | ""; adminNotes: string };
  fullDetailsEdit: any;
  showAudit: boolean;
  showFullDetails: boolean;
  showNotifications: boolean;
  isMounting: boolean;
  viewMode: "active" | "archived";
  archivedDetails: { storagePath: string; referenceId: string } | null;
  codingSymptomIndex: number | null;
  meddraQuery: string;
  codingDrugIndex: number | null;
  whodrugQuery: string;
}

export const initialReportPageState: ReportPageState = {
  search: "",
  filterStatus: "All",
  filterType: "All",
  selectedReport: null,
  selectedReportIds: [],
  mode: "view",
  editData: { status: "", severity: "", adminNotes: "" },
  fullDetailsEdit: {},
  showAudit: false,
  showFullDetails: true,
  showNotifications: true,
  isMounting: true,
  viewMode: "active",
  archivedDetails: null,
  codingSymptomIndex: null,
  meddraQuery: "",
  codingDrugIndex: null,
  whodrugQuery: "",
};

export type ReportPageAction =
  | { type: "SET"; field: keyof ReportPageState; value: any }
  | { type: "MERGE"; payload: Partial<ReportPageState> }
  | { type: "TOGGLE_SELECT_ID"; id: string };

export function reportPageReducer(state: ReportPageState, action: ReportPageAction): ReportPageState {
  switch (action.type) {
    case "SET":
      return { ...state, [action.field]: action.value };
    case "MERGE":
      return { ...state, ...action.payload };
    case "TOGGLE_SELECT_ID": {
      const exists = state.selectedReportIds.includes(action.id);
      return {
        ...state,
        selectedReportIds: exists
          ? state.selectedReportIds.filter((i) => i !== action.id)
          : [...state.selectedReportIds, action.id],
      };
    }
  }
}

interface ReportManagementContextValue {
  state: ReportPageState;
  setSearch: (v: string) => void;
  setFilterStatus: (v: string) => void;
  setFilterType: (v: string) => void;
  setSelectedReport: (r: Report | null) => void;
}

const ReportManagementContext = createContext<ReportManagementContextValue | null>(null);

export function ReportManagementProvider({
  state,
  setSearch,
  setFilterStatus,
  setFilterType,
  setSelectedReport,
  children,
}: ReportManagementContextValue & { children: ReactNode }) {
  const value = useMemo(
    () => ({ state, setSearch, setFilterStatus, setFilterType, setSelectedReport }),
    [state, setSearch, setFilterStatus, setFilterType, setSelectedReport]
  );

  return (
    <ReportManagementContext.Provider value={value}>
      {children}
    </ReportManagementContext.Provider>
  );
}

export function useReportManagementContext() {
  const ctx = useContext(ReportManagementContext);
  if (!ctx) throw new Error("useReportManagementContext must be used inside ReportManagementProvider");
  return ctx;
}
