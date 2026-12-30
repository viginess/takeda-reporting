import { create } from 'xmlbuilder2';
import { patientReports, hcpReports, familyReports } from '../../../db/core/schema.js';
import { OID, expressHL7Date, appendReactionsAndLabs, appendDrug } from './clinical-sections.js';

export type PatientReport = typeof patientReports.$inferSelect;
export type HCPReport = typeof hcpReports.$inferSelect;
export type FamilyReport = typeof familyReports.$inferSelect;

/**
 * Unified Safety Report Type for E2B(R3) Generation
 */
export type SafetyReport = PatientReport | HCPReport | FamilyReport;

/**
 * E2B(R3) XML GENERATION WORKFLOW:
 * 1. Initialize Root (MCCI_IN200100UV01) with HL7 v3 OIDs.
 * 2. Map Sender/Receiver clinical identifiers.
 * 3. Construct Patient (D) and Medical History (D.7.r).
 * 4. ROUTING RULE: Symptoms with results (testValue) route to F.r (Labs), others to E.i (Reactions).
 * 5. DRUG LOGIC: Suspect drugs (Category 1) require mandatory causality cross-references.
 */
export function generateE2BR3(
  report: SafetyReport,
  options: {
    senderId: string;
    receiverId: string;
    reportType?: 'Patient' | 'HCP' | 'Family';
    meddraVersion?: string;
    whodrugVersion?: string;
  }
): string {
  const now = new Date();
  const messageDate = report.createdAt ? new Date(report.createdAt) : now;
  const prefix = (report as any).countryCode || 'US';

  const timestamp = expressHL7Date(messageDate) || '';
  const messageId = `${prefix}-CLINSOLUTION-${timestamp}-${(report.referenceId || report.id.substring(0, 8)).toUpperCase()}`;
  const reporterCountry = (report as any).countryCode || 'US';

  const doc = create({ version: '1.0', encoding: 'UTF-8' })
    .ele('MCCI_IN200100UV01', {
      ITSVersion: 'XML_1.0',
      xmlns: 'urn:hl7-org:v3',
      'xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
      'xsi:schemaLocation': 'urn:hl7-org:v3 MCCI_IN200100UV01.xsd',
    });

  // Batch Header (MCCI Transmission Wrapper)
  doc
    .ele('id', { root: OID.MESSAGE_ID, extension: messageId }).up()
    .ele('creationTime', { value: timestamp }).up()
    .ele('responseModeCode', { code: 'D' }).up()
    .ele('interactionId', { root: '2.16.840.1.113883.1.6', extension: 'MCCI_IN200100UV01' }).up()
    .ele('name', { code: 'ICH-ICSR-R3' }).up();

  // Message Payload
  const icsr = doc.ele('PORR_IN049016UV');
  icsr
    .ele('id', { root: OID.MESSAGE_ID, extension: messageId }).up()
    .ele('creationTime', { value: timestamp }).up()
    .ele('interactionId', { root: '2.16.840.1.113883.1.6', extension: 'PORR_IN049016UV' }).up()
    .ele('processingCode', { code: 'P' }).up()
    .ele('processingModeCode', { code: 'T' }).up()
    .ele('acceptAckCode', { code: 'AL' }).up();

  // 1. MESSAGE-level Transmission Details (INSIDE PORR)
  icsr
    .ele('receiver', { typeCode: 'RCV' })
    .ele('device', { classCode: 'DEV', determinerCode: 'INSTANCE' })
    .ele('id', { root: '2.16.840.1.113883.3.989.2.1.3.14', extension: options.receiverId || 'EVHUMAN' }).up()
    .up().up();

  icsr
    .ele('sender', { typeCode: 'SND' })
    .ele('device', { classCode: 'DEV', determinerCode: 'INSTANCE' })
    .ele('id', { root: '2.16.840.1.113883.3.989.2.1.3.13', extension: options.senderId || 'SENDER' }).up()
    .up().up();

  const controlAct = icsr.ele('controlActProcess', { classCode: 'CACT', moodCode: 'EVN' });
  controlAct.ele('code', { code: 'PORR_TE049016UV', codeSystem: '2.16.840.1.113883.1.18' }).up();

  // 2. BATCH-level Transmission Details (AFTER PORR, at root level)
  doc
    .ele('receiver', { typeCode: 'RCV' })
    .ele('device', { classCode: 'DEV', determinerCode: 'INSTANCE' })
    .ele('id', { root: '2.16.840.1.113883.3.989.2.1.3.14', extension: options.receiverId || 'EVHUMAN' }).up()
    .up().up();

  doc
    .ele('sender', { typeCode: 'SND' })
    .ele('device', { classCode: 'DEV', determinerCode: 'INSTANCE' })
    .ele('id', { root: '2.16.840.1.113883.3.989.2.1.3.13', extension: options.senderId || 'SENDER' }).up()
    .up().up();

  // Reporter (Author)
  const hDetails: any = (report as any).reporterDetails || (report as any).hcpDetails || report.patientDetails || {};
  const author = controlAct.ele('authorOrPerformer', { typeCode: 'AUT' });
  const assignedPersonRole = author.ele('assignedPerson', { classCode: 'ASSIGNED' });
  assignedPersonRole.ele('id', { root: '2.16.840.1.113883.3.989.2.1.1.1', extension: '1' }).up();

  const assignedPersonEntity = assignedPersonRole.ele('assignedPerson', { classCode: 'PSN', determinerCode: 'INSTANCE' });
  const rName = assignedPersonEntity.ele('name');
  rName.ele('given').txt(hDetails.firstName || hDetails.name || hDetails.initials || 'Reporter').up();
  rName.ele('family').txt(hDetails.lastName || 'Initial').up();

  const org = assignedPersonRole.ele('representedOrganization', { classCode: 'ORG', determinerCode: 'INSTANCE' });
  org.ele('id', { root: '2.16.840.1.113883.3.989.2.1.3.13', extension: options.senderId || 'SENDER' }).up();
  org.ele('addr').ele('country').txt(reporterCountry).up();

  // Investigation Event
  const subject = controlAct.ele('subject', { typeCode: 'SUBJ' });
  const investigationEvent = subject.ele('investigationEvent', { classCode: 'INVSTG', moodCode: 'EVN' });
  const reportId = (report.safetyReportId || report.referenceId || report.id).toUpperCase();
  investigationEvent
    .ele('id', { root: OID.CASE_ID, extension: reportId }).up()
    .ele('id', { root: OID.WORLDWIDE_ID, extension: reportId }).up();

  let reportTypeCode = '3';
  const typeText = (report.reporterType || options.reportType || '').toUpperCase();
  if (typeText === 'HCP' || typeText === 'PATIENT' || typeText === 'SPONTANEOUS') reportTypeCode = '1';

  investigationEvent
    .ele('code', { code: reportTypeCode, codeSystem: OID.REPORT_TYPE }).up()
    .ele('statusCode', { code: 'active' }).up()
    .ele('effectiveTime').ele('low', { value: expressHL7Date(report.createdAt) || timestamp }).up().up()
    .ele('availabilityTime', { value: expressHL7Date(report.lastUpdatedAt || report.updatedAt || report.createdAt) || timestamp }).up();

  // Narratives (H.1)
  const caseNarrative = (report as any).description || report.additionalDetails;
  if (caseNarrative) {
    investigationEvent
      .ele('outboundRelationship', { typeCode: 'REFR' })
      .ele('relatedInvestigation', { classCode: 'INVSTG', moodCode: 'EVN' })
      .ele('code', { code: 'H.1', codeSystem: '2.16.840.1.113883.3.989.2.1.1.22' }).up()
      .ele('subjectOf2', { typeCode: 'SUBJ' })
      .ele('investigationCharacteristic', { classCode: 'OBS', moodCode: 'EVN' })
      .ele('code', { code: 'H.1', codeSystem: '2.16.840.1.113883.3.989.2.1.1.22' }).up()
      .ele('value', { 'xsi:type': 'ED' }).txt(caseNarrative).up();
  }

  // Attachments
  const attachments: any[] = (report.attachments as any[]) || [];
  attachments.forEach((att, attIdx) => {
    investigationEvent
      .ele('reference', { typeCode: 'REFR' })
      .ele('document', { classCode: 'DOC', moodCode: 'EVN' })
      .ele('code', { code: '1', codeSystem: '2.16.840.1.113883.3.989.2.1.1.27' }).up()
      .ele('title').txt(att.fileName || `Attachment-${attIdx}`).up()
      .ele('text', { mediaType: att.mimeType || 'application/pdf', representation: 'B64' }).txt(att.base64Data || att.content).up();
  });

  // Case Seriousness (A.1.5.1) & Expedited Criteria
  const severityVal = (report.severity || '').toLowerCase();
  const isSerious =
    (report as any).seriousness === '1' ||
    (report as any).isSerious === true ||
    severityVal === 'fatal' ||
    severityVal === 'life-threatening';
  investigationEvent
    .ele('component', { typeCode: 'COMP' })
    .ele('observationEvent', { classCode: 'OBS', moodCode: 'EVN' })
    .ele('code', { code: '15', codeSystem: '2.16.840.1.113883.3.989.2.1.1.19' }).up()
    .ele('value', { 'xsi:type': 'BL', value: isSerious ? 'true' : 'false' }).up();

  const isExpedited = severityVal === 'fatal' || severityVal === 'life-threatening';
  investigationEvent
    .ele('component', { typeCode: 'COMP' })
    .ele('observationEvent', { classCode: 'OBS', moodCode: 'EVN' })
    .ele('code', { code: '23', codeSystem: OID.EXPEDITED_CONDITION }).up()
    .ele('value', { 'xsi:type': 'BL', value: isExpedited ? 'true' : 'false' }).up();

  // Assessment & Patient
  const assessment = investigationEvent
    .ele('component', { typeCode: 'COMP' })
    .ele('adverseEventAssessment', { classCode: 'INVSTG', moodCode: 'EVN' });
  const subject1 = assessment.ele('subject1', { typeCode: 'SBJ' }).ele('primaryRole', { classCode: 'INVSBJ' });

  const pDetails: any = report.patientDetails || {};
  const pPerson = subject1.ele('player1', { classCode: 'PSN', determinerCode: 'INSTANCE' });
  if (pDetails.initials) pPerson.ele('name').txt(pDetails.initials).up();
  if (pDetails.gender) {
    let gc = 'UN';
    const gStr = pDetails.gender.toString().toUpperCase();
    if (gStr === '1' || gStr === 'M') gc = 'M';
    else if (gStr === '2' || gStr === 'F') gc = 'F';
    pPerson.ele('administrativeGenderCode', { code: gc, codeSystem: OID.GENDER }).up();
  }
  if (pDetails.dob) {
    const dob = expressHL7Date(pDetails.dob);
    if (dob) pPerson.ele('birthTime', { value: dob }).up();
  }

  if (pDetails.ageValue) {
    subject1
      .ele('subjectOf2', { typeCode: 'SBJ' })
      .ele('observation', { classCode: 'OBS', moodCode: 'EVN' })
      .ele('code', { code: '3', codeSystem: '2.16.840.1.113883.3.989.2.1.1.11' }).up()
      .ele('value', { 'xsi:type': 'PQ', value: pDetails.ageValue, unit: 'a' }).up();
  }

  if ((report as any).isParentChildReport && (report as any).parentDetails) {
    const parent = (report as any).parentDetails;
    subject1
      .ele('subjectOf2', { typeCode: 'SBJ' })
      .ele('investigationCharacteristic', { classCode: 'OBS', moodCode: 'EVN' })
      .ele('code', { code: '10', codeSystem: '2.16.840.1.113883.3.989.2.1.1.1' }).up()
      .ele('value', { 'xsi:type': 'ST' }).txt(parent.initials || 'Parent').up();
  }

  // Clinical Reactions (E.i), Labs (F.r), Medical History (D.7.1), & Drugs (G.k)
  appendReactionsAndLabs(subject1, report, options.meddraVersion);
  ((report.products as any[]) || []).forEach((p, i) => appendDrug(subject1, p, '1', 'SUSP', i, options.whodrugVersion));
  ((report.otherMedications as any[]) || []).forEach((om, i) => appendDrug(subject1, om, '4', 'CONCOM', i, options.whodrugVersion));

  // Reporter Comments (H.2)
  if ((report as any).reporterComments) {
    investigationEvent
      .ele('outboundRelationship', { typeCode: 'SPRT' })
      .ele('relatedInvestigation', { classCode: 'INVSTG', moodCode: 'EVN' })
      .ele('code', { code: 'H.2', codeSystem: '2.16.840.1.113883.3.989.2.1.1.22' }).up()
      .ele('subjectOf2', { typeCode: 'SUBJ' })
      .ele('investigationCharacteristic', { classCode: 'OBS', moodCode: 'EVN' })
      .ele('code', { code: 'H.2', codeSystem: '2.16.840.1.113883.3.989.2.1.1.22' }).up()
      .ele('value', { 'xsi:type': 'ED' }).txt((report as any).reporterComments).up();
  }

  return doc.end({ prettyPrint: true });
}
