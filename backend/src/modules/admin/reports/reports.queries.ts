import { sql, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { viewerProcedure } from '../../../trpc/core/procedures.js';
import { db } from '../../../db/core/index.js';
import { archivedReports } from "../../../db/archive/archive.schema.js";
import { auditLogs } from "../../../db/audit/audit.schema.js";
import { companies, companyNotifications } from "../../../db/company/company.schema.js";
import { mapReportRecord } from "./reports.mapper.js";
import { getReportFromArchive } from "../../../jobs/archive-storage.js";

export {
  getDashboardStats,
  getUrgentReports,
  getStatusDistribution,
  getMonthlyVolume,
} from "./reports.analytics.js";

export const getAllReports = viewerProcedure.query(async () => {
  const res = await db.execute(sql`
      SELECT 
        id, 
        reference_id as "referenceId",
        'Patient' as "reporterType", 
        status, 
        severity, 
        admin_notes as "adminNotes", 
        created_at as "createdAt", 
        patient_details as "patientDetails", 
        hcp_details as "hcpDetails",
        NULL as "reporterDetails",
        symptoms,
        additional_details as "additionalDetails",
        products,
        other_medications as "otherMedications",
        medical_history as "medicalHistory",
        lab_tests as "labTests",
        attachments,
        taking_other_meds as "takingOtherMeds",
        has_relevant_history as "hasRelevantHistory",
        lab_tests_performed as "labTestsPerformed",
        xml_url as "xmlUrl",
        pdf_url as "pdfUrl",
        is_valid as "isValid",
        validation_errors as "validationErrors"
      FROM patient_reports
      UNION ALL
      SELECT 
        id, 
        reference_id as "referenceId",
        'HCP' as "reporterType", 
        status, 
        severity, 
        admin_notes as "adminNotes", 
        created_at as "createdAt", 
        patient_details as "patientDetails", 
        NULL as "hcpDetails",
        reporter_details as "reporterDetails",
        symptoms,
        additional_details as "additionalDetails",
        products,
        other_medications as "otherMedications",
        medical_history as "medicalHistory",
        lab_tests as "labTests",
        attachments,
        taking_other_meds as "takingOtherMeds",
        has_relevant_history as "hasRelevantHistory",
        lab_tests_performed as "labTestsPerformed",
        xml_url as "xmlUrl",
        pdf_url as "pdfUrl",
        is_valid as "isValid",
        validation_errors as "validationErrors"
      FROM hcp_reports
      UNION ALL
      SELECT 
        id, 
        reference_id as "referenceId",
        'Family' as "reporterType", 
        status, 
        severity, 
        admin_notes as "adminNotes", 
        created_at as "createdAt", 
        patient_details as "patientDetails", 
        hcp_details as "hcpDetails",
        NULL as "reporterDetails",
        symptoms,
        additional_details as "additionalDetails",
        products,
        other_medications as "otherMedications",
        medical_history as "medicalHistory",
        lab_tests as "labTests",
        attachments,
        taking_other_meds as "takingOtherMeds",
        has_relevant_history as "hasRelevantHistory",
        lab_tests_performed as "labTestsPerformed",
        xml_url as "xmlUrl",
        pdf_url as "pdfUrl",
        is_valid as "isValid",
        validation_errors as "validationErrors"
      FROM family_reports
      ORDER BY "createdAt" DESC
    `);

  const reportIds = res.rows.map((r: any) => r.id);
  let audits: any[] = [];
  let notifications: any[] = [];

  if (reportIds.length > 0) {
    audits = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.entity, "report"));

    notifications = await db
      .select({
        id: companyNotifications.id,
        reportId: companyNotifications.reportId,
        status: companyNotifications.status,
        sentAt: companyNotifications.sentAt,
        error: companyNotifications.lastError,
        companyName: companies.name
      })
      .from(companyNotifications)
      .leftJoin(companies, eq(companyNotifications.companyId, companies.id))
      .where(inArray(companyNotifications.reportId, reportIds));
  }

  return res.rows.map((row: any) => mapReportRecord(row, audits, notifications));
});

export const getArchivedReports = viewerProcedure.query(async () => {
  return await db
    .select()
    .from(archivedReports)
    .orderBy(sql`archived_at DESC`);
});

export const getArchivedReportDetails = viewerProcedure
  .input(z.object({ storagePath: z.string() }))
  .query(async ({ input }) => {
    return await getReportFromArchive(input.storagePath);
  });
