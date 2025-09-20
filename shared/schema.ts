import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const contentUploads = pgTable("content_uploads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  contentType: text("content_type").notNull(), // 'text', 'music', 'image', 'video'
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  filePath: text("file_path").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export const evaluations = pgTable("evaluations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  contentId: varchar("content_id").references(() => contentUploads.id).notNull(),
  contentType: text("content_type").notNull(),
  overallScore: real("overall_score").notNull(),
  metrics: jsonb("metrics").notNull(), // Store detailed metrics as JSON
  recommendations: jsonb("recommendations"), // AI-generated recommendations
  processingStatus: text("processing_status").default("pending").notNull(), // 'pending', 'processing', 'completed', 'failed'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const comparisons = pgTable("comparisons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  contentAId: varchar("content_a_id").references(() => contentUploads.id).notNull(),
  contentBId: varchar("content_b_id").references(() => contentUploads.id).notNull(),
  comparisonType: text("comparison_type").notNull(), // 'ai_vs_human', 'ai_vs_ai'
  results: jsonb("results").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertContentUploadSchema = createInsertSchema(contentUploads).omit({
  id: true,
  uploadedAt: true,
});

export const insertEvaluationSchema = createInsertSchema(evaluations).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertComparisonSchema = createInsertSchema(comparisons).omit({
  id: true,
  createdAt: true,
});

export type ContentUpload = typeof contentUploads.$inferSelect;
export type InsertContentUpload = z.infer<typeof insertContentUploadSchema>;
export type Evaluation = typeof evaluations.$inferSelect;
export type InsertEvaluation = z.infer<typeof insertEvaluationSchema>;
export type Comparison = typeof comparisons.$inferSelect;
export type InsertComparison = z.infer<typeof insertComparisonSchema>;

// Content type enums
export const ContentType = z.enum(['text', 'music', 'image', 'video']);
export const ProcessingStatus = z.enum(['pending', 'processing', 'completed', 'failed']);
