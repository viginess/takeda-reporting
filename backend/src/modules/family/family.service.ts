import { db } from "../../db/core/index.js";
import { familyReports } from "../../db/core/schema.js";
import { determineNotificationData } from "../../utils/common/notification-helper.js";
import {
  finalizeReportCreation,
  generateReferenceId,
  getSystemSettingsOrDefault,
  normalizeSymptomsWithIds,
} from "../../utils/common/report-creation.js";

/**
 * Handles the logic for creating a new Family report.
 */
export async function createFamilyReport(input: any) {
  const settings = await getSystemSettingsOrDefault();

  const [row] = await db
    .insert(familyReports)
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
      status: input.status ?? "new",
      severity: input.severity || determineNotificationData(input, "Family", "TEMP").type,
      meddraVersion: settings.clinicalConfig?.meddraVersion || "29.1",
      countryCode: input.countryCode,
      senderTimezoneOffset: input.senderTimezoneOffset,
    })
    .returning();

  await finalizeReportCreation({
    row,
    input,
    reporterType: "Family",
    table: familyReports,
    settings,
  });

  return row;
}
