import { db } from "../../db/core/index.js";
import { hcpReports } from "../../db/core/schema.js";
import { determineNotificationData } from "../../utils/common/notification-helper.js";
import {
  finalizeReportCreation,
  generateReferenceId,
  getSystemSettingsOrDefault,
} from "../../utils/common/report-creation.js";

/**
 * Handles the logic for creating a new HCP report.
 */
export async function createHcpReport(input: any) {
  const settings = await getSystemSettingsOrDefault();

  const [row] = await db
    .insert(hcpReports)
    .values({
      referenceId: generateReferenceId(),
      products: input.products ?? [],
      symptoms: input.symptoms ?? [],
      patientDetails: input.patientDetails ?? {},
      reporterDetails: input.reporterDetails ?? {},
      takingOtherMeds: input.takingOtherMeds,
      otherMedications: input.otherMedications ?? [],
      hasRelevantHistory: input.hasRelevantHistory,
      medicalHistory: input.medicalHistory ?? [],
      labTestsPerformed: input.labTestsPerformed,
      labTests: input.labTests ?? [],
      additionalDetails: input.additionalDetails,
      attachments: input.attachments ?? [],
      agreedToTerms: input.agreedToTerms,
      status: input.status ?? "new",
      severity: input.severity || determineNotificationData(input, "HCP", "TEMP").type,
      meddraVersion: settings.clinicalConfig?.meddraVersion || "29.1",
      countryCode: input.countryCode,
      senderTimezoneOffset: input.senderTimezoneOffset,
    })
    .returning();

  await finalizeReportCreation({
    row,
    input,
    reporterType: "HCP",
    table: hcpReports,
    settings,
    boostWarningToUrgent: true,
  });

  return row;
}
