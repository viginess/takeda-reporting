import { eq } from "drizzle-orm";
import { adminProcedure } from "../../../trpc/core/procedures.js";
import { db } from "../../../db/core/index.js";
import { patientReports, hcpReports, familyReports } from "../../../db/core/schema.js";

export const revalidateAllReports = adminProcedure.mutation(async () => {
  const { preValidateFormData } = await import("../../e2b/validation/pre-validator.js");
  const tables = [patientReports, hcpReports, familyReports];
  for (const table of tables) {
    const all = await db.select().from(table);
    await Promise.all(
      all.map((r) => {
        const res = preValidateFormData(r);
        return db
          .update(table)
          .set({ isValid: res.valid, validationErrors: res.errors } as any)
          .where(eq(table.id, r.id));
      })
    );
  }
  return { success: true };
});
