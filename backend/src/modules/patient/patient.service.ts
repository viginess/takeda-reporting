import { db } from "../../db/core/index.js";
import { patientReports } from "../../db/core/schema.js";
import { determineNotificationData } from "../../utils/common/notification-helper.js";
import {
  finalizeReportCreation,
  generateReferenceId,
  getSystemSettingsOrDefault,
  normalizeSymptomsWithIds,
} from "../../utils/common/report-creation.js";

/**
 * Handles the logic for creating a new Patient report.
 */
export async function createPatientReport(input: any) {
  const settings = await getSystemSettingsOrDefault();

  const [row] = await db
    .insert(patientReports)
    .values({
      referenceId: generateReferenceId(),
      products: input.products ?? [],
      symptoms: normalizeSymptomsWithIds(input.symptoms),
      patientDetails: input.patientDetails ?? {},
      hcpDetails: input.hcpDetails ?? {},
      takingOtherMeds: input.takingOtherMeds,
      otherMedications: input.otherMedications ?? [],
      hasRelevantHistory: input.hasRelevantHistory,
      medicalHistory: input.medicalHistory ?? [],
      labTestsPerformed: input.labTestsPerformed,
      labTests: input.labTests ?? [],
      additionalDetails: input.additionalDetails,
      attachments: input.attachments ?? [],
      agreedToTerms: input.agreedToTerms,
      reporterType: input.reporterType || "Patient",
      status: input.status ?? "new",
      severity: input.severity || determineNotificationData(input, "Patient", "TEMP").type,
      meddraVersion: settings.clinicalConfig?.meddraVersion || "29.1",
      countryCode: input.countryCode,
      senderTimezoneOffset: input.senderTimezoneOffset,
    })
    .returning();

  await finalizeReportCreation({
    row,
    input,
    reporterType: "Patient",
    table: patientReports,
    settings,
  });

  return row;
}
