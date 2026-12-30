import { eq } from "drizzle-orm";
import { db } from "../../db/core/index.js";
import { notifications } from "../../db/core/schema.js";
import { systemSettings } from "../../db/admin/settings.schema.js";
import { determineNotificationData, shouldCreateNotification } from "./notification-helper.js";
import { runReportingWorkflow } from "./reporting-workflow.js";

const DEFAULT_SETTINGS = {
  id: 1,
  notificationThresholds: {
    urgentAlerts: true,
    alertThreshold: "All Severities",
    notifyOnApproval: true,
    emailDigest: false,
    digestFrequency: "Daily",
    smsAlerts: false,
  },
} as any;

/**
 * Fetches singleton system settings once, falling back to safe defaults.
 */
export async function getSystemSettingsOrDefault() {
  const [settings] = await db.select().from(systemSettings).where(eq(systemSettings.id, 1));
  return settings ?? DEFAULT_SETTINGS;
}

/**
 * Generates a unique REP-XXXXXX reference ID.
 */
export function generateReferenceId(): string {
  return `REP-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
}

/**
 * Adds fallback reactionId values to symptoms that don't have one.
 */
export function normalizeSymptomsWithIds(symptoms: any[] = []) {
  return symptoms.map((s: any, idx: number) => ({
    ...s,
    reactionId: s.reactionId || `REAC-${Date.now()}-${idx}`,
  }));
}

/**
 * Shared post-insert workflow for Patient, HCP, and Family reports:
 * creates system notification if warranted and awaits the reporting workflow.
 */
export async function finalizeReportCreation(params: {
  row: { id: string; referenceId?: string | null };
  input: any;
  reporterType: "Patient" | "HCP" | "Family";
  table: any;
  settings: any;
  boostWarningToUrgent?: boolean;
}) {
  const { row, input, reporterType, table, settings, boostWarningToUrgent } = params;
  const notifData = determineNotificationData(input, reporterType, row.referenceId || row.id);

  if (shouldCreateNotification(settings, notifData)) {
    const type = boostWarningToUrgent && notifData.type === "warning" ? "urgent" : notifData.type;
    await db.insert(notifications).values({
      type,
      title: notifData.title,
      desc: notifData.desc,
      time: notifData.time,
      date: notifData.date,
      reportId: notifData.reportId,
      classificationReason: notifData.classificationReason,
    });
  }

  await runReportingWorkflow({
    reportId: row.id,
    reporterType,
    table,
  });
}
