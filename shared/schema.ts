import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  isAdmin: boolean("is_admin").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const detectionResults = pgTable("detection_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  content: text("content").notNull(),
  classification: text("classification").notNull(), // Safe, Suspicious, High Risk
  confidence: integer("confidence").notNull(), // 0-100
  flaggedTerms: jsonb("flagged_terms").$type<string[]>().default([]).notNull(),
  explanation: text("explanation").notNull(),
  modelVersion: text("model_version").default("hybrid-v1").notNull(),
  highlightedContent: text("highlighted_content"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const feedback = pgTable("feedback", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  detectionResultId: varchar("detection_result_id").notNull(),
  userId: varchar("user_id"),
  feedbackType: text("feedback_type").notNull(), // false_positive, false_negative, correct
  actualClassification: text("actual_classification"), // User's correction
  comments: text("comments"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const modelPerformance = pgTable("model_performance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  modelVersion: text("model_version").notNull(),
  accuracy: integer("accuracy").notNull(), // 0-100
  precision: integer("precision").notNull(), // 0-100
  recall: integer("recall").notNull(), // 0-100
  f1Score: integer("f1_score").notNull(), // 0-100
  testDataSize: integer("test_data_size").notNull(),
  trainingDate: timestamp("training_date").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
});

export const loginUserSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const insertDetectionResultSchema = createInsertSchema(detectionResults).omit({
  id: true,
  createdAt: true,
});

export const insertFeedbackSchema = createInsertSchema(feedback).omit({
  id: true,
  createdAt: true,
});

export const analyzeTextSchema = z.object({
  text: z.string().min(1, "Text is required"),
  userId: z.string().optional(),
  includeHighlighting: z.boolean().default(true),
});

export const feedbackSchema = z.object({
  detectionResultId: z.string().min(1, "Detection result ID is required"),
  feedbackType: z.enum(["false_positive", "false_negative", "correct"]),
  actualClassification: z.enum(["Safe", "Suspicious", "High Risk"]).optional(),
  comments: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginUser = z.infer<typeof loginUserSchema>;
export type User = typeof users.$inferSelect;
export type DetectionResult = typeof detectionResults.$inferSelect;
export type InsertDetectionResult = z.infer<typeof insertDetectionResultSchema>;
export type Feedback = typeof feedback.$inferSelect;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
export type ModelPerformance = typeof modelPerformance.$inferSelect;
export type AnalyzeTextRequest = z.infer<typeof analyzeTextSchema>;
export type FeedbackRequest = z.infer<typeof feedbackSchema>;
