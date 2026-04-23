import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, applications, leads, programs, subscriptions, userProfiles, savedApplications } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================
// Applications
// ============================================

export async function createApplication(userId: number, programId: number, tier: 'basic' | 'priority' | 'concierge', amount: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(applications).values({
    userId,
    programId,
    tier,
    amount: amount.toString() as any,
    status: 'pending',
    paymentStatus: 'pending',
  });

  return result;
}

export async function getUserApplications(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(applications).where(eq(applications.userId, userId));
}

export async function getApplicationById(applicationId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(applications).where(eq(applications.id, applicationId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateApplicationStatus(applicationId: number, status: string, paymentStatus: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(applications)
    .set({ status: status as any, paymentStatus: paymentStatus as any })
    .where(eq(applications.id, applicationId));
}

// ============================================
// Programs/Countries
// ============================================

export async function getAllPrograms() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(programs);
}

export async function getProgramById(programId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(programs).where(eq(programs.id, programId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createProgram(data: {
  name: string;
  country: string;
  flag: string;
  region: string;
  description?: string;
  grantMin?: number;
  grantMax?: number;
  grantCurrency?: string;
  imageUrl?: string;
  disneyNearby?: boolean;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(programs).values({
    name: data.name,
    country: data.country,
    flag: data.flag,
    region: data.region,
    description: data.description,
    grantMin: data.grantMin,
    grantMax: data.grantMax,
    grantCurrency: data.grantCurrency || 'USD',
    imageUrl: data.imageUrl,
    disneyNearby: data.disneyNearby || false,
  });
}

// ============================================
// Subscriptions
// ============================================

export async function getUserSubscription(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createOrUpdateSubscription(userId: number, tier: 'free' | 'premium', stripeSubscriptionId?: string, monthlyPrice?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getUserSubscription(userId);

  if (existing) {
    return await db.update(subscriptions)
      .set({
        tier,
        stripeSubscriptionId: stripeSubscriptionId || existing.stripeSubscriptionId,
        monthlyPrice: monthlyPrice ? monthlyPrice.toString() as any : existing.monthlyPrice,
        status: 'active',
      })
      .where(eq(subscriptions.userId, userId));
  } else {
    return await db.insert(subscriptions).values({
      userId,
      tier,
      stripeSubscriptionId,
      monthlyPrice: monthlyPrice ? monthlyPrice.toString() as any : undefined,
      status: 'active',
    });
  }
}

// ============================================
// Leads
// ============================================

export async function createLead(userId: number, email: string, data: {
  name?: string;
  phone?: string;
  nationality?: string;
  profession?: string;
  income?: string;
  interestedCountries?: string[];
  applicationTier?: 'basic' | 'priority' | 'concierge';
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(leads).values({
    userId,
    email,
    name: data.name,
    phone: data.phone,
    nationality: data.nationality,
    profession: data.profession,
    income: data.income,
    interestedCountries: data.interestedCountries || [],
    applicationTier: data.applicationTier,
    leadQuality: 'medium',
  });
}

export async function updateLead(userId: number, data: Partial<{
  applicationCount: number;
  totalSpent: string;
  leadQuality: 'high' | 'medium' | 'low';
}>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(leads)
    .set(data)
    .where(eq(leads.userId, userId));
}

export async function getAllLeads() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(leads);
}

export async function getLeadsByQuality(quality: 'high' | 'medium' | 'low') {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(leads).where(eq(leads.leadQuality, quality));
}

export async function markLeadsAsExported(leadIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(leads)
    .set({ exported: true, exportedAt: new Date() })
    .where(eq(leads.exported, false));
}

// ============================================
// Saved Applications
// ============================================

export async function saveApplication(userId: number, programId: number, matchScore: number = 0) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(savedApplications).values({
    userId,
    programId,
    matchScore,
  });
}

export async function getUserSavedApplications(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(savedApplications).where(eq(savedApplications.userId, userId));
}

export async function removeSavedApplication(userId: number, programId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.delete(savedApplications)
    .where(and(eq(savedApplications.userId, userId), eq(savedApplications.programId, programId)));
}

// ============================================
// User Profiles
// ============================================

export async function getUserProfile(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createOrUpdateUserProfile(userId: number, data: {
  nationality?: string;
  profession?: string;
  experience?: number;
  income?: string;
  skills?: string[];
  languages?: string[];
  goals?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getUserProfile(userId);

  if (existing) {
    return await db.update(userProfiles)
      .set(data)
      .where(eq(userProfiles.userId, userId));
  } else {
    return await db.insert(userProfiles).values({
      userId,
      ...data,
    });
  }
}
