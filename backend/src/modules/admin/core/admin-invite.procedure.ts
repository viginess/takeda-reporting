import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getSupabaseAdmin } from "../../../utils/services/supabase.js";
import { superAdminProcedure } from "../../../trpc/core/procedures.js";
import { db } from "../../../db/core/index.js";
import { admins } from "../../../db/core/schema.js";

export const inviteAdmin = superAdminProcedure
  .input(
    z.object({
      email: z.string().email(),
      role: z.enum(["super_admin", "admin", "viewer"]),
      redirectTo: z.string().url().optional(),
    }),
  )
  .mutation(async ({ input }) => {
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const supabaseAdmin = getSupabaseAdmin();

    let authDataFinal;

    // 1. Invite user via Supabase Auth
    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.inviteUserByEmail(input.email, {
        redirectTo:
          input.redirectTo || `${frontendUrl}/admin/reset-password`,
      });

    if (authError) {
      if (
        authError.message.includes("already been registered") ||
        authError.status === 422
      ) {
        const { data: usersData } = await supabaseAdmin.auth.admin.listUsers();
        const existingUser = usersData.users.find(
          (u: any) => u.email === input.email,
        );

        if (existingUser) {
          if (!existingUser.last_sign_in_at) {
            await supabaseAdmin.auth.admin.deleteUser(existingUser.id);
            const { data: retryData, error: retryError } =
              await supabaseAdmin.auth.admin.inviteUserByEmail(input.email, {
                redirectTo:
                  input.redirectTo ||
                  `${frontendUrl}/admin/reset-password`,
              });

            if (retryError) {
              throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to re-invite the user.",
              });
            }
            authDataFinal = retryData;
          } else {
            throw new TRPCError({
              code: "CONFLICT",
              message:
                "This user is already an active administrator. To change their access, modify their role in the 'Existing Admins' list.",
            });
          }
        } else {
          throw new TRPCError({
            code: "CONFLICT",
            message: "This email address is already registered in the system.",
          });
        }
      } else {
        console.error("Error inviting user via Supabase:", authError);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: authError.message || "Failed to invite user via Supabase.",
        });
      }
    } else {
      authDataFinal = authData;
    }

    if (!authDataFinal?.user) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create user in Supabase.",
      });
    }

    const newUserId = authDataFinal.user.id;

    // 2. Insert into our admins table, so they immediately have the defined role
    try {
      const [row] = await db
        .insert(admins)
        .values({
          id: newUserId,
          email: input.email,
          role: input.role,
          lastLoginAt: null,
          failedLoginAttempts: 0,
          lockedAt: null,
        })
        .onConflictDoUpdate({
          target: admins.id,
          set: {
            role: input.role,
            updatedAt: new Date(),
          },
        })
        .returning();

      return { success: true, data: row };
    } catch (dbErr: any) {
      console.error("Error creating admin record after invite:", dbErr);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "User was invited but failed to create admin profile record.",
      });
    }
  });
