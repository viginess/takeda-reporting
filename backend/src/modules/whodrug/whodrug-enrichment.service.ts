import { db } from '../../db/core/index.js';
import { whodrugDd, whodrugIng, whodrugDda, whodrugIna, whodrugMan } from '../../db/whodrug/whodrug.schema.js';
import { eq, and, sql } from 'drizzle-orm';

export type EnrichedDrugInfo = {
  companyCode: string | null;
  ingredients: { code: string; name: string }[];
  atcs: { code: string; name: string }[];
};

/**
 * Fetches enriched drug data (Ingredients, ATC, Company) for a list of 8-digit DRN+Seq1 codes.
 */
export async function fetchEnrichedDrugData(
  codes: string[],
  activeVersionId: number
): Promise<Record<string, EnrichedDrugInfo>> {
  if (!codes.length) return {};

  const keys = codes.map((c) => ({
    drn: c.substring(0, 6),
    seq1: c.substring(6, 8),
  }));

  // 1. Fetch Substance Mapping (ING)
  const ingResults = await db.select({
    drn: whodrugIng.drugRecordNumber,
    seq1: whodrugIng.seq1,
    ingredientCode: whodrugIng.ingredientCode,
    ingredientName: sql<string | null>`NULL`,
  })
    .from(whodrugIng)
    .where(and(
      sql`(${whodrugIng.drugRecordNumber}, ${whodrugIng.seq1}) IN (VALUES ${sql.join(keys.map((k) => sql`(${k.drn}, ${k.seq1})`), sql`, `)})`,
      eq(whodrugIng.versionId, activeVersionId),
    ));

  // 2. Fetch ATC Mapping (DDA + INA)
  const atcResults = await db.select({
    drn: whodrugDda.drugRecordNumber,
    seq1: whodrugDda.seq1,
    atcCode: sql<string>`regexp_replace(${whodrugDda.atcCode}, '^\\d+', '')`,
    rawAtcCode: whodrugDda.atcCode,
    atcDescription: whodrugIna.description,
  })
    .from(whodrugDda)
    .leftJoin(whodrugIna, and(
      sql`regexp_replace(${whodrugDda.atcCode}, '^\\d+', '') = ${whodrugIna.atcCode}`,
      eq(whodrugDda.versionId, whodrugIna.versionId),
    ))
    .where(and(
      sql`(${whodrugDda.drugRecordNumber}, ${whodrugDda.seq1}) IN (VALUES ${sql.join(keys.map((k) => sql`(${k.drn}, ${k.seq1})`), sql`, `)})`,
      eq(whodrugDda.versionId, activeVersionId),
    ));

  // 3. Recover missing ingredient names using the Preferred Name (INN, Seq2='001') strategy
  const missingIngredients = ingResults.filter((r) => !r.ingredientName);
  const recoveredNames: Record<string, string> = {};

  if (missingIngredients.length > 0) {
    const missingDrnsForIng = [...new Set(missingIngredients.map((r) => r.drn))];
    const preferredRecords = await db.select({
      drn: whodrugDd.drugRecordNumber,
      name: whodrugDd.tradeName,
    })
      .from(whodrugDd)
      .where(and(
        sql`${whodrugDd.drugRecordNumber} IN (VALUES ${sql.join(missingDrnsForIng.map((d) => sql`(${d})`), sql`, `)})`,
        eq(whodrugDd.seq2, '001'),
      ));

    preferredRecords.forEach((r) => {
      recoveredNames[r.drn] = r.name;
    });
  }

  // 4. Assemble Results
  const mapping: Record<string, EnrichedDrugInfo> = {};
  codes.forEach((c) => {
    mapping[c] = { companyCode: null, ingredients: [], atcs: [] };
  });

  const coreResults = await db.select({
    drn: whodrugDd.drugRecordNumber,
    seq1: whodrugDd.seq1,
    companyCode: whodrugMan.companyCode,
  })
    .from(whodrugDd)
    .leftJoin(whodrugMan, eq(whodrugDd.companyId, whodrugMan.id))
    .where(sql`(${whodrugDd.drugRecordNumber}, ${whodrugDd.seq1}) IN (VALUES ${sql.join(keys.map((k) => sql`(${k.drn}, ${k.seq1})`), sql`, `)})`);

  coreResults.forEach((r) => {
    const code = `${r.drn}${r.seq1}`;
    if (mapping[code]) mapping[code].companyCode = r.companyCode;
  });

  ingResults.forEach((r) => {
    const code = `${r.drn}${r.seq1}`;
    if (mapping[code]) {
      const recoveredName = recoveredNames[r.drn] || null;
      mapping[code].ingredients.push({
        code: r.ingredientCode,
        name: r.ingredientName || recoveredName || r.ingredientCode,
      });
    }
  });

  atcResults.forEach((r) => {
    const code = `${r.drn}${r.seq1}`;
    if (mapping[code]) {
      mapping[code].atcs.push({
        code: r.atcCode,
        name: r.atcDescription || 'Unknown classification',
      });
    }
  });

  return mapping;
}
