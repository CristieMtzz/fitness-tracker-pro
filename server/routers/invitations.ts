import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { clientInvitations, clientProfiles, users } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

// Middleware para verificar que el usuario es entrenador
const trainerProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== "trainer" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Solo entrenadores pueden invitar clientes" });
  }

  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

  return next({ ctx });
});

export const invitationsRouter = router({
  // Send invitation to client
  sendInvitation: trainerProcedure
    .input(
      z.object({
        clientEmail: z.string().email(),
        clientName: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Check if user already exists
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, input.clientEmail))
        .limit(1);

      if (existingUser.length > 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Este email ya está registrado en el sistema",
        });
      }

      // Check if invitation already exists
      const existingInvitation = await db
        .select()
        .from(clientInvitations)
        .where(
          and(
            eq(clientInvitations.email, input.clientEmail),
            eq(clientInvitations.status, "pending")
          )
        )
        .limit(1);

      if (existingInvitation.length > 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Ya existe una invitación pendiente para este email",
        });
      }

      // Generate invitation code
      const invitationCode = nanoid(12);

      // Create invitation record
      const [result] = await db.insert(clientInvitations).values({
        inviteCode: invitationCode,
        email: input.clientEmail,
        trainerId: ctx.user.id,
        status: "pending",
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      });

      // Send invitation email
      const invitationUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/invite/${invitationCode}`;

      try {
        await resend.emails.send({
          from: "noreply@thehiddencode.com.mx",
          to: input.clientEmail,
          subject: "¡Invitación a Fitness Tracker Pro!",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background-color: #000000; padding: 20px; text-align: center;">
                <h1 style="color: #D4AF37; margin: 0;">FITNESS TRACKER PRO</h1>
              </div>
              
              <div style="padding: 30px; background-color: #f5f5f5;">
                <h2 style="color: #333;">¡Hola ${input.clientName}!</h2>
                
                <p style="color: #666; font-size: 16px; line-height: 1.6;">
                  Has sido invitado a unirte a <strong>Fitness Tracker Pro</strong>, una plataforma completa para seguimiento de entrenamientos y progreso físico.
                </p>
                
                <p style="color: #666; font-size: 16px; line-height: 1.6;">
                  Haz clic en el botón de abajo para aceptar la invitación y crear tu cuenta:
                </p>
                
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${invitationUrl}" style="background-color: #D4AF37; color: #000000; padding: 12px 30px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
                    ACEPTAR INVITACIÓN
                  </a>
                </div>
                
                <p style="color: #999; font-size: 14px;">
                  O copia este enlace en tu navegador:<br/>
                  <a href="${invitationUrl}" style="color: #D4AF37;">${invitationUrl}</a>
                </p>
                
                <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
                
                <p style="color: #999; font-size: 12px;">
                  Esta invitación es válida por 7 días. Si no creaste una cuenta, puedes ignorar este email.
                </p>
              </div>
            </div>
          `,
        });
      } catch (error) {
        console.error("Error sending invitation email:", error);
        // Continue even if email fails
      }

      return { success: true, invitationCode };
    }),

  // Get invitation details
  getInvitation: protectedProcedure
    .input(z.object({ code: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      const invitation = await db
        .select()
        .from(clientInvitations)
        .where(eq(clientInvitations.inviteCode, input.code))
        .limit(1);

      if (!invitation.length) return null;

      const inv = invitation[0];

      // Check if expired
      if (inv.expiresAt && new Date(inv.expiresAt) < new Date()) {
        return null;
      }

      // Check if already accepted
      if (inv.status !== "pending") {
        return null;
      }

      return {
        code: inv.inviteCode,
        clientEmail: inv.email,
        clientName: inv.email,
      };
    }),

  // Accept invitation (used during registration)
  acceptInvitation: protectedProcedure
    .input(z.object({ code: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const invitation = await db
        .select()
        .from(clientInvitations)
        .where(eq(clientInvitations.inviteCode, input.code))
        .limit(1);

      if (!invitation.length) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Invitación no encontrada" });
      }

      const inv = invitation[0];

      // Check if expired
      if (inv.expiresAt && new Date(inv.expiresAt) < new Date()) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "La invitación ha expirado" });
      }

      // Check if already accepted
      if (inv.status !== "pending") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Esta invitación ya fue aceptada" });
      }

      // Update invitation status
      await db
        .update(clientInvitations)
        .set({ status: "accepted" })
        .where(eq(clientInvitations.inviteCode, input.code));

      // Create client profile for the user
      const trainer = await db
        .select()
        .from(users)
        .where(eq(users.id, inv.trainerId))
        .limit(1);

      if (trainer.length > 0) {
        const trainerProfile = await db
          .select()
          .from(clientProfiles) // This should be trainerProfiles but using what's available
          .where(eq(clientProfiles.userId, inv.trainerId))
          .limit(1);

        if (trainerProfile.length > 0) {
          // Create client profile linked to trainer
          await db.insert(clientProfiles).values({
            userId: ctx.user.id,
            trainerId: trainerProfile[0].id,
          });
        }
      }

      return { success: true };
    }),

  // Get pending invitations sent by trainer
  getPendingInvitations: trainerProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    return await db
      .select()
      .from(clientInvitations)
      .where(
        and(
          eq(clientInvitations.trainerId, ctx.user.id),
          eq(clientInvitations.status, "pending")
        )
      );
  }),

  // Cancel invitation
  cancelInvitation: trainerProcedure
    .input(z.object({ code: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const invitation = await db
        .select()
        .from(clientInvitations)
        .where(eq(clientInvitations.inviteCode, input.code))
        .limit(1);

      if (!invitation.length) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Invitación no encontrada" });
      }

      if (invitation[0].trainerId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "No tienes permiso para cancelar esta invitación" });
      }

      await db
        .update(clientInvitations)
        .set({ status: "expired" })
        .where(eq(clientInvitations.inviteCode, input.code));

      return { success: true };
    }),
});
