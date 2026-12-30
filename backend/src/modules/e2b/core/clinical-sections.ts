import crypto from 'crypto';

export const OID = {
  CASE_ID: '2.16.840.1.113883.3.989.2.1.3.1',
  WORLDWIDE_ID: '2.16.840.1.113883.3.989.2.1.3.2',
  MESSAGE_ID: '2.16.840.1.113883.3.989.2.1.3.22',
  MEDDRA: '2.16.840.1.113883.6.163',
  ISO3166: '1.0.3166.1.2.2',
  REPORT_TYPE: '2.16.840.1.113883.3.989.2.1.1.1',
  EXPEDITED_CONDITION: '2.16.840.1.113883.3.989.2.1.1.19',
  GENDER: '2.16.840.1.113883.5.1',
  CAUSALITY: '2.16.840.1.113883.3.989.2.1.1.19',
};

export function expressHL7Date(d: string | Date | null | undefined): string | null {
  if (!d) return null;
  const date = typeof d === 'string' ? new Date(d) : d;
  if (isNaN(date.getTime())) return null;
  return (
    date.getUTCFullYear().toString() +
    (date.getUTCMonth() + 1).toString().padStart(2, '0') +
    date.getUTCDate().toString().padStart(2, '0') +
    date.getUTCHours().toString().padStart(2, '0') +
    date.getUTCMinutes().toString().padStart(2, '0') +
    date.getUTCSeconds().toString().padStart(2, '0')
  );
}

export function appendReactionsAndLabs(
  subject1: any,
  report: any,
  meddraVersionOption?: string
) {
  const allSymptoms: any[] = (report.symptoms as any[]) || [];
  const symptoms = allSymptoms.filter((s) => !s.testValue && !s.result);
  const investigationSymptoms = allSymptoms.filter((s) => s.testValue || s.result);

  symptoms.forEach((s) => {
    const rObs = subject1.ele('subjectOf2', { typeCode: 'SBJ' }).ele('observation', { classCode: 'OBS', moodCode: 'EVN' });
    rObs
      .ele('id', { root: '2.16.840.1.113883.3.989.2.1.3.2', extension: s.reactionId || `REAC-${crypto.randomUUID()}` }).up()
      .ele('code', { code: 'ASSERTION', codeSystem: '2.16.840.1.113883.5.4' }).up();

    if (s.eventStartDate || s.eventEndDate) {
      const time = rObs.ele('effectiveTime', { 'xsi:type': 'IVL_TS' });
      const lowVal = expressHL7Date(s.eventStartDate);
      if (lowVal) time.ele('low', { value: lowVal }).up();
      if (s.eventEndDate && s.eventEndDate !== 'Ongoing') {
        const highVal = expressHL7Date(s.eventEndDate);
        if (highVal) time.ele('high', { value: highVal }).up();
      }
    }

    const medV = report.meddraVersion || meddraVersionOption || '29.0';
    const valNode = rObs.ele('value', { 'xsi:type': 'CE', code: s.lltCode || s.meddraCode, codeSystem: OID.MEDDRA, displayName: s.lltName || s.name });
    valNode
      .ele('originalText').txt(s.name || 'Symptom').up()
      .ele('qualifier')
      .ele('name', { code: 'G.i.2.1', codeSystem: '2.16.840.1.113883.3.989.2.1.1.20' }).up()
      .ele('value', { 'xsi:type': 'CE', code: medV, codeSystem: '2.16.840.1.113883.3.989.2.1.1.9' }).up();

    const severity = (report.severity || '').toLowerCase();
    if (severity && severity !== 'info') {
      let code = '6';
      if (severity === 'fatal') code = '1';
      else if (severity === 'life-threatening') code = '2';
      rObs
        .ele('outboundRelationship2', { typeCode: 'PERT' })
        .ele('observation', { classCode: 'OBS', moodCode: 'EVN' })
        .ele('code', { code: '38', codeSystem: '2.16.840.1.113883.3.989.2.1.1.11' }).up()
        .ele('value', { 'xsi:type': 'CE', code, codeSystem: '2.16.840.1.113883.3.989.2.1.1.10' }).up();
    }

    if (s.outcome) {
      const oMap: any = { recovered: '1', improved: '3', ongoing: '4', death: '6', unknown: '0' };
      rObs
        .ele('outboundRelationship2', { typeCode: 'PERT' })
        .ele('observation', { classCode: 'OBS', moodCode: 'EVN' })
        .ele('code', { code: '27', codeSystem: '2.16.840.1.113883.3.989.5.1.3.2.1.10' }).up()
        .ele('value', { 'xsi:type': 'CE', code: oMap[s.outcome] || '0', codeSystem: '2.16.840.1.113883.3.989.5.1.3.2.1.10' }).up();
    }
  });

  const tests = [
    ...((report.labTests as any[]) || []),
    ...investigationSymptoms.map((is) => ({
      meddraCode: is.lltCode || is.meddraCode,
      testName: is.lltName || is.name,
      testValue: is.testValue || is.result,
      unit: is.unit || '1',
    })),
  ];
  tests.forEach((t, tidx) => {
    const tOrg = subject1.ele('subjectOf2', { typeCode: 'SBJ' }).ele('organizer', { classCode: 'CATEGORY', moodCode: 'EVN' });
    tOrg
      .ele('code', { code: '3', codeSystem: '2.16.840.1.113883.3.989.2.1.1.20' }).up()
      .ele('component', { typeCode: 'COMP' })
      .ele('observation', { classCode: 'OBS', moodCode: 'EVN' })
      .ele('id', { root: '2.16.840.1.113883.3.989.2.1.3.2', extension: `TEST-${tidx}` }).up()
      .ele('code', { code: t.meddraCode, codeSystem: OID.MEDDRA, displayName: t.testName || t.name })
      .ele('originalText').txt(t.testName || t.name).up().up()
      .ele('value', { 'xsi:type': 'IVL_PQ', value: t.testValue, unit: t.unit || '1' }).up();
  });

  const history: any[] = (report.medicalHistory as any[]) || [];
  history.forEach((h, hidx) => {
    const hLowVal = expressHL7Date(h.startDate);
    const hEffTime = subject1
      .ele('subjectOf', { typeCode: 'SBJ' })
      .ele('observation', { classCode: 'OBS', moodCode: 'EVN' })
      .ele('id', { root: '2.16.840.1.113883.3.989.2.1.3.2', extension: `HIST-${hidx}` }).up()
      .ele('code', { code: '7', codeSystem: '2.16.840.1.113883.5.1.3.2.1.10' }).up()
      .ele('value', { 'xsi:type': 'CE', code: h.meddraCode || '10000000', codeSystem: OID.MEDDRA, displayName: h.meddraTerm || h.condition }).up();

    if (hLowVal) {
      hEffTime.ele('effectiveTime').ele('low', { value: hLowVal }).up().up();
    }
  });
}

export function appendDrug(
  subject1: any,
  d: any,
  category: string,
  prefix: string,
  idx: number,
  whodrugVersionOption?: string
) {
  const drugOrg = subject1.ele('subjectOf2', { typeCode: 'SBJ' }).ele('organizer', { classCode: 'CATEGORY', moodCode: 'EVN' });
  drugOrg.ele('code', { code: category === '1' ? '1' : '4', codeSystem: '2.16.840.1.113883.3.989.2.1.1.20' }).up();

  const substAdmin = drugOrg.ele('component', { typeCode: 'COMP' }).ele('substanceAdministration', { classCode: 'SBADM', moodCode: 'EVN' });
  substAdmin.ele('id', { root: '2.16.840.1.113883.3.989.2.1.3.22', extension: `${prefix}-${idx}` }).up();

  if (d.startDate || d.endDate) {
    const time = substAdmin.ele('effectiveTime', { 'xsi:type': 'IVL_TS' });
    const dLowVal = expressHL7Date(d.startDate);
    if (dLowVal) time.ele('low', { value: dLowVal }).up();
    const dHighVal = expressHL7Date(d.endDate);
    if (dHighVal) time.ele('high', { value: dHighVal }).up();
    time.up();
  }

  if (d.route) substAdmin.ele('routeCode', { code: d.route.toUpperCase(), codeSystem: '2.16.840.1.113883.3.989.2.1.1.21' }).up();
  if (d.dosage) substAdmin.ele('doseQuantity', { value: d.dosage.match(/\d+/)?.[0] || '1', unit: d.dosage.replace(/\d+/g, '').trim() || '1' }).up();

  const consumable = substAdmin.ele('consumable', { typeCode: 'CSM' }).ele('instanceOfKind', { classCode: 'INST' });
  const pInstance = consumable.ele('productInstanceInstance', { classCode: 'MMAT', determinerCode: 'INSTANCE' });
  if (d.batchNumber || d.batch) pInstance.ele('lotNumberText').txt(d.batchNumber || d.batch).up();
  const matKind = pInstance.ele('asInstanceOfKind', { classCode: 'INST' }).ele('kindOfMaterialKind', { classCode: 'MAT', determinerCode: 'KIND' });

  if (d.whodrugCode) {
    matKind
      .ele('code', {
        code: d.whodrugCode,
        codeSystem: '2.16.840.1.113883.6.294',
        codeSystemVersion: whodrugVersionOption || 'WHODrug Global B3 Mar 2025',
        displayName: d.productName || d.product,
      }).up();
  } else {
    matKind.ele('code', { nullFlavor: 'NA' }).up();
  }
  matKind.ele('name').txt(d.productName || d.product || 'Unknown Drug').up();

  if (d.ingredients && Array.isArray(d.ingredients) && d.ingredients.length > 0) {
    d.ingredients.forEach((ing: any) => {
      pInstance
        .ele('ingredient', { classCode: 'ACTI' })
        .ele('quantity')
        .ele('numerator', { 'xsi:type': 'PQ', value: '1', unit: '1' }).up()
        .ele('denominator', { 'xsi:type': 'PQ', value: '1', unit: '1' }).up()
        .up()
        .ele('ingredientProductInstance', { classCode: 'MMAT', determinerCode: 'INSTANCE' })
        .ele('asInstanceOfKind', { classCode: 'INST' })
        .ele('kindOfMaterialKind', { classCode: 'MAT', determinerCode: 'KIND' })
        .ele('code', {
          code: ing.code,
          codeSystem: '2.16.840.1.113883.6.294',
          codeSystemVersion: whodrugVersionOption || 'WHODrug Global B3 Mar 2025',
          displayName: ing.name,
        }).up()
        .ele('name').txt(ing.name).up()
        .up().up().up().up();
    });
  }

  if (d.atcs && Array.isArray(d.atcs)) {
    d.atcs.forEach((atc: any) => {
      substAdmin
        .ele('outboundRelationship2', { typeCode: 'COMP' })
        .ele('observation', { classCode: 'OBS', moodCode: 'EVN' })
        .ele('code', { code: 'G.k.2.1.r', codeSystem: '2.16.840.1.113883.3.989.2.1.1.20' }).up()
        .ele('value', { 'xsi:type': 'CE', code: atc.code, codeSystem: '2.16.840.1.113883.6.73', displayName: atc.name }).up()
        .up().up();
    });
  }

  substAdmin
    .ele('outboundRelationship2', { typeCode: 'COMP' })
    .ele('observation', { classCode: 'OBS', moodCode: 'EVN' })
    .ele('code', { code: '6', codeSystem: '2.16.840.1.113883.3.989.2.1.1.12' }).up()
    .ele('value', { 'xsi:type': 'CE', code: category, codeSystem: '2.16.840.1.113883.3.989.2.1.1.13' }).up().up().up();

  if (d.condition || d.indication) {
    substAdmin
      .ele('outboundRelationship2', { typeCode: 'RSON' })
      .ele('observation', { classCode: 'OBS', moodCode: 'EVN' })
      .ele('id', { root: '2.16.840.1.113883.3.989.2.1.3.2', extension: `IND-${prefix}-${idx}` }).up()
      .ele('code', { code: '19', codeSystem: '2.16.840.1.113883.3.989.2.1.1.19' }).up()
      .ele('value', { 'xsi:type': 'ED' }).txt(d.condition || d.indication).up();
  }

  if (category === '1') {
    substAdmin
      .ele('outboundRelationship2', { typeCode: 'CAUS' })
      .ele('observation', { classCode: 'OBS', moodCode: 'EVN' })
      .ele('code', { code: '9', codeSystem: '2.16.840.1.113883.3.989.2.1.1.12' }).up()
      .ele('value', { 'xsi:type': 'CE', code: d.causality || '3', codeSystem: '2.16.840.1.113883.3.989.2.1.1.19' }).up().up().up();

    if (d.reactions) {
      d.reactions.forEach((r: any) => {
        substAdmin
          .ele('outboundRelationship2', { typeCode: 'PERT' })
          .ele('observation', { classCode: 'OBS', moodCode: 'EVN' })
          .ele('code', { code: '39', codeSystem: OID.CAUSALITY }).up()
          .ele('value', { 'xsi:type': 'CE', code: r.causalityCode || '1', codeSystem: '2.16.840.1.113883.3.989.2.1.1.16' }).up()
          .ele('subject1', { typeCode: 'SUBJ' })
          .ele('adverseEffectReference', { classCode: 'OBS', moodCode: 'EVN' })
          .ele('id', { root: '2.16.840.1.113883.3.989.2.1.3.2', extension: r.reactionId }).up().up().up().up();
      });
    }
  }
}
