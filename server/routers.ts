import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Programs/Countries
  programs: router({
    list: publicProcedure.query(async () => {
      return await db.getAllPrograms();
    }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getProgramById(input.id);
      }),
  }),

  // Applications
  applications: router({
    create: protectedProcedure
      .input(z.object({
        programId: z.number(),
        tier: z.enum(['basic', 'priority', 'concierge']),
        amount: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        return await db.createApplication(
          ctx.user.id,
          input.programId,
          input.tier,
          input.amount
        );
      }),
    
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserApplications(ctx.user.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const app = await db.getApplicationById(input.id);
        if (app && app.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        return app;
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.string(),
        paymentStatus: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const app = await db.getApplicationById(input.id);
        if (app && app.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        return await db.updateApplicationStatus(input.id, input.status, input.paymentStatus);
      }),
  }),

  // Subscriptions
  subscriptions: router({
    getUser: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserSubscription(ctx.user.id);
    }),

    upgrade: protectedProcedure
      .input(z.object({
        tier: z.enum(['free', 'premium']),
        stripeSubscriptionId: z.string().optional(),
        monthlyPrice: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return await db.createOrUpdateSubscription(
          ctx.user.id,
          input.tier,
          input.stripeSubscriptionId,
          input.monthlyPrice
        );
      }),
  }),

  // Saved Applications
  saved: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserSavedApplications(ctx.user.id);
    }),

    save: protectedProcedure
      .input(z.object({
        programId: z.number(),
        matchScore: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return await db.saveApplication(ctx.user.id, input.programId, input.matchScore || 0);
      }),

    remove: protectedProcedure
      .input(z.object({ programId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        return await db.removeSavedApplication(ctx.user.id, input.programId);
      }),
  }),

  // User Profile
  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserProfile(ctx.user.id);
    }),

    update: protectedProcedure
      .input(z.object({
        nationality: z.string().optional(),
        profession: z.string().optional(),
        experience: z.number().optional(),
        income: z.string().optional(),
        skills: z.array(z.string()).optional(),
        languages: z.array(z.string()).optional(),
        goals: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return await db.createOrUpdateUserProfile(ctx.user.id, input);
      }),
  }),

  // Match Scoring
  matching: router({
    calculateScore: protectedProcedure
      .input(z.object({
        programId: z.number(),
      }))
      .query(async ({ input, ctx }) => {
        const { calculateMatchScore } = await import('./matchScoring');
        const userProfile = await db.getUserProfile(ctx.user.id);
        const program = await db.getProgramById(input.programId);

        if (!userProfile || !program) {
          throw new Error("User profile or program not found");
        }

        // Normalize profile
        const profile = {
          nationality: userProfile.nationality ?? undefined,
          profession: userProfile.profession ?? undefined,
          experience: userProfile.experience ?? undefined,
          income: userProfile.income ?? undefined,
          skills: userProfile.skills ?? undefined,
          languages: userProfile.languages ?? undefined,
          goals: userProfile.goals ?? undefined,
        };

        // Normalize program
        const normalizedProgram = {
          id: program.id,
          name: program.name,
          country: program.country,
          description: program.description ?? undefined,
          eligibilityTags: program.eligibilityTags ?? undefined,
        };

        return await calculateMatchScore(profile, normalizedProgram);
      }),

    getTopMatches: protectedProcedure
      .input(z.object({
        topN: z.number().default(5),
      }))
      .query(async ({ input, ctx }) => {
        const { getTopMatches } = await import('./matchScoring');
        const userProfile = await db.getUserProfile(ctx.user.id);
        const programs = await db.getAllPrograms();

        if (!userProfile) {
          throw new Error("User profile not found");
        }

        // Normalize profile
        const profile = {
          nationality: userProfile.nationality ?? undefined,
          profession: userProfile.profession ?? undefined,
          experience: userProfile.experience ?? undefined,
          income: userProfile.income ?? undefined,
          skills: userProfile.skills ?? undefined,
          languages: userProfile.languages ?? undefined,
          goals: userProfile.goals ?? undefined,
        };

        // Normalize programs
        const normalizedPrograms = programs.map(p => ({
          id: p.id,
          name: p.name,
          country: p.country,
          description: p.description ?? undefined,
          eligibilityTags: p.eligibilityTags ?? undefined,
        }));

        return await getTopMatches(profile, normalizedPrograms, input.topN);
      }),
  }),

  // Leads (Admin only)
  leads: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== 'admin') {
        throw new Error("Unauthorized: Admin only");
      }
      return await db.getAllLeads();
    }),

    getByQuality: protectedProcedure
      .input(z.object({ quality: z.enum(['high', 'medium', 'low']) }))
      .query(async ({ input, ctx }) => {
        if (ctx.user.role !== 'admin') {
          throw new Error("Unauthorized: Admin only");
        }
        return await db.getLeadsByQuality(input.quality);
      }),

    export: protectedProcedure
      .input(z.object({ leadIds: z.array(z.number()) }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== 'admin') {
          throw new Error("Unauthorized: Admin only");
        }
        return await db.markLeadsAsExported(input.leadIds);
      }),
  }),
});

export type AppRouter = typeof appRouter;
