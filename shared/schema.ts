import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const scans = pgTable("scans", {
  id: serial("id").primaryKey(),
  replicateId: text("replicate_id"), // Kept for backward compatibility or future use
  avatarId: text("avatar_id"), // Meshcapade Avatar ID
  status: text("status").notNull().default("starting"), // starting, processing, succeeded, failed, canceled
  imageUrl: text("image_url").notNull(),
  modelUrl: text("model_url"), // The resulting 3D model URL
  error: text("error"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertScanSchema = createInsertSchema(scans).omit({
  id: true,
  createdAt: true,
  replicateId: true,
  status: true,
  modelUrl: true,
  error: true
});

export type Scan = typeof scans.$inferSelect;
export type InsertScan = z.infer<typeof insertScanSchema>;
