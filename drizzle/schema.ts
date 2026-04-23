import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, boolean } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Countries/Programs table
 */
export const programs = mysqlTable("programs", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  country: varchar("country", { length: 100 }).notNull(),
  flag: varchar("flag", { length: 10 }).notNull(),
  region: varchar("region", { length: 100 }).notNull(),
  description: text("description"),
  grantMin: int("grantMin"),
  grantMax: int("grantMax"),
  grantCurrency: varchar("grantCurrency", { length: 10 }).default("USD"),
  eligibilityTags: json("eligibilityTags").$type<string[]>().default([]),
  imageUrl: text("imageUrl"),
  disneyNearby: boolean("disneyNearby").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Program = typeof programs.$inferSelect;
export type InsertProgram = typeof programs.$inferInsert;

/**
 * User applications to programs
 */
export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  programId: int("programId").notNull(),
  tier: mysqlEnum("tier", ["basic", "priority", "concierge"]).notNull(),
  status: mysqlEnum("status", ["pending", "submitted", "under_review", "approved", "rejected"]).default("pending"),
  paymentId: varchar("paymentId", { length: 255 }),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "completed", "failed"]).default("pending"),
  amount: decimal("amount", { precision: 10, scale: 2 }),
  profileData: json("profileData").$type<Record<string, unknown>>(),
  documentsUploaded: json("documentsUploaded").$type<string[]>().default([]),
  progress: int("progress").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Application = typeof applications.$inferSelect;
export type InsertApplication = typeof applications.$inferInsert;

/**
 * User subscriptions
 */
export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  tier: mysqlEnum("tier", ["free", "premium"]).default("free"),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }),
  status: mysqlEnum("status", ["active", "canceled", "past_due"]).default("active"),
  monthlyPrice: decimal("monthlyPrice", { precision: 10, scale: 2 }),
  renewalDate: timestamp("renewalDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

/**
 * Lead database for export to third parties
 */
export const leads = mysqlTable("leads", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  name: text("name"),
  phone: varchar("phone", { length: 20 }),
  nationality: varchar("nationality", { length: 100 }),
  profession: varchar("profession", { length: 255 }),
  income: varchar("income", { length: 50 }),
  interestedCountries: json("interestedCountries").$type<string[]>().default([]),
  applicationTier: mysqlEnum("applicationTier", ["basic", "priority", "concierge"]),
  applicationCount: int("applicationCount").default(0),
  totalSpent: decimal("totalSpent", { precision: 10, scale: 2 }).default("0"),
  leadQuality: mysqlEnum("leadQuality", ["high", "medium", "low"]).default("medium"),
  exported: boolean("exported").default(false),
  exportedAt: timestamp("exportedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;

/**
 * Saved applications (bookmarks)
 */
export const savedApplications = mysqlTable("savedApplications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  programId: int("programId").notNull(),
  matchScore: int("matchScore").default(0),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SavedApplication = typeof savedApplications.$inferSelect;
export type InsertSavedApplication = typeof savedApplications.$inferInsert;

/**
 * User profile data for match scoring
 */
export const userProfiles = mysqlTable("userProfiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  nationality: varchar("nationality", { length: 100 }),
  profession: varchar("profession", { length: 255 }),
  experience: int("experience"),
  income: varchar("income", { length: 50 }),
  skills: json("skills").$type<string[]>().default([]),
  languages: json("languages").$type<string[]>().default([]),
  goals: text("goals"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;