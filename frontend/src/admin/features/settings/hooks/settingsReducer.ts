import { type Section } from "../types";

export type Role = "super_admin" | "admin" | "viewer";

export interface SettingsFormState {
  active: Section;
  unsaved: boolean;
  saved: boolean;
  pendingSection: Section | null;
  isMounting: boolean;
  senderId: string;
  receiverId: string;
  retention: string;
  firstName: string;
  lastName: string;
  userId: string | null;
  sessionTimeout: string;
  maxLoginAttempts: string;
  passwordExpiry: string;
  meddraVersion: string;
  lockoutCooldown: string;
  smtpHost: string;
  smtpPort: string;
  smtpUser: string;
  smtpPass: string;
  smtpFrom: string;
  inviteEmail: string;
  inviteRole: Role;
  urgentAlerts: boolean;
  alertThreshold: string;
  notifyOnApproval: boolean;
  userTwoFA: boolean;
  roleChanges: Record<string, Role>;
}

export const initialSettingsState: SettingsFormState = {
  active: "account",
  unsaved: false,
  saved: false,
  pendingSection: null,
  isMounting: true,
  senderId: "",
  receiverId: "",
  retention: "",
  firstName: "",
  lastName: "",
  userId: null,
  sessionTimeout: "",
  maxLoginAttempts: "5",
  passwordExpiry: "90 days",
  meddraVersion: "29.1",
  lockoutCooldown: "30 min",
  smtpHost: "",
  smtpPort: "587",
  smtpUser: "",
  smtpPass: "",
  smtpFrom: "",
  inviteEmail: "",
  inviteRole: "admin",
  urgentAlerts: false,
  alertThreshold: "",
  notifyOnApproval: false,
  userTwoFA: false,
  roleChanges: {},
};

export type SettingsAction =
  | { type: "MERGE"; payload: Partial<SettingsFormState> }
  | { type: "SET_FIELD"; field: keyof SettingsFormState; value: any }
  | { type: "UPDATE_ROLE_CHANGES"; updater: Record<string, Role> | ((prev: Record<string, Role>) => Record<string, Role>) };

export function settingsReducer(state: SettingsFormState, action: SettingsAction): SettingsFormState {
  switch (action.type) {
    case "MERGE":
      return { ...state, ...action.payload };
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "UPDATE_ROLE_CHANGES": {
      const next = typeof action.updater === "function" ? action.updater(state.roleChanges) : action.updater;
      return { ...state, roleChanges: next };
    }
  }
}
