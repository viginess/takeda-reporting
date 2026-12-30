import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { eq, sql } from "drizzle-orm";
export { inviteAdmin } from "./admin-invite.procedure.js";
import {
  protectedProcedure,
  viewerProcedure,
  superAdminProcedure,
} from '../../../trpc/core/procedures.js';
import { db } from '../../../db/core/index.js';
import { admins } from '../../../db/core/schema.js';

export const syncProfile = protectedProcedure
  .input(
    z.object({
      id: z.string().uuid(),
      email: z.string().email(),
    }),
  )
  .mutation(async ({ input }) => {
    try {
      // Check if this is the very first user in the database
      const [{ count }] = await db
        .select({ count: sql`count(*)`.mapWith(Number) })
        .from(admins);

      const isFirstUser = count === 0;

      const [row] = await db
        .insert(admins)
        .values({
          id: input.id,
          email: input.email,
          role: isFirstUser ? "super_admin" : "admin",
          lastLoginAt: new Date(),
          lastActiveAt: new Date(),
          failedLoginAttempts: 0,
          lockedAt: null,
        })
        .onConflictDoUpdate({
          target: admins.id,
          set: {
            lastLoginAt: new Date(),
            lastActiveAt: new Date(),
            failedLoginAttempts: 0,
            lockedAt: null,
            updatedAt: new Date(),
          },
        })
        .returning();

      return { success: true, data: row };
    } catch (err: any) {
      console.error("Error in syncProfile:", err);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: err.message || "Failed to sync admin profile",
      });
    }
  });

export const updateAdminProfile = viewerProcedure
  .input(
    z.object({
      firstName: z.string(),
      lastName: z.string(),
    }),
  )
  .mutation(async ({ input, ctx }) => {
    const adminId = ctx.user.id;
    const [row] = await db
      .update(admins)
      .set({
        firstName: input.firstName,
        lastName: input.lastName,
        updatedAt: new Date(),
      })
      .where(eq(admins.id, adminId))
      .returning();

    return { success: true, data: row };
  });

export const syncPasswordChange = protectedProcedure.mutation(
  async ({ ctx }) => {
    const adminId = ctx.user.id;
    const [row] = await db
      .update(admins)
      .set({
        passwordChangedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(admins.id, adminId))
      .returning();

    return { success: true, data: row };
  },
);

export const getMe = viewerProcedure.query(async ({ ctx }) => {
  const adminId = ctx.user.id;
  const [admin] = await db.select().from(admins).where(eq(admins.id, adminId));

  if (!admin) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Admin profile not found.",
    });
  }

  return admin;
});

export const getAdmins = superAdminProcedure.query(async () => {
  return await db.select().from(admins).orderBy(admins.email);
});

export const updateAdminRole = superAdminProcedure
  .input(
    z.object({
      adminId: z.string().uuid(),
      role: z.enum(["super_admin", "admin", "viewer"]),
    }),
  )
  .mutation(async ({ input, ctx }) => {
    // Prevent self-demotion as a safeguard
    if (input.adminId === ctx.user.id && input.role !== "super_admin") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "You cannot demote your own Super Admin role.",
      });
    }

    const [updated] = await db
      .update(admins)
      .set({
        role: input.role,
        updatedAt: new Date(),
      })
      .where(eq(admins.id, input.adminId))
      .returning();

    if (!updated) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Admin user not found.",
      });
    }

    return { success: true, data: updated };
  });

export const unlockAdmin = superAdminProcedure
  .input(z.object({ adminId: z.string().uuid() }))
  .mutation(async ({ input }) => {
    const [updated] = await db
      .update(admins)
      .set({
        failedLoginAttempts: 0,
        lockedAt: null,
        updatedAt: new Date(),
      })
      .where(eq(admins.id, input.adminId))
      .returning();

    if (!updated) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Admin user not found.",
      });
    }

    return { success: true, data: updated };
  });

export const toggleTwoFactor = viewerProcedure
  .input(z.object({ enabled: z.boolean() }))
  .mutation(async ({ input, ctx }) => {
    const adminId = ctx.user.id;
    const [updated] = await db
      .update(admins)
      .set({
        twoFactorEnabled: input.enabled,
        updatedAt: new Date(),
      })
      .where(eq(admins.id, adminId))
      .returning();

    if (!updated) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Admin user not found.",
      });
    }

    return { success: true, data: updated };
  });

