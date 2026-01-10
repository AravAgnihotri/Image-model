import { db } from "./db";
import {
  scans,
  type Scan,
  type InsertScan,
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getScans(): Promise<Scan[]>;
  getScan(id: number): Promise<Scan | undefined>;
  createScan(scan: InsertScan & { replicateId?: string; status?: string; modelUrl?: string; imageUrl: string }): Promise<Scan>;
  updateScan(id: number, updates: Partial<Scan>): Promise<Scan>;
}

export class DatabaseStorage implements IStorage {
  async getScans(): Promise<Scan[]> {
    return await db.select().from(scans).orderBy(scans.createdAt);
  }

  async getScan(id: number): Promise<Scan | undefined> {
    const [scan] = await db.select().from(scans).where(eq(scans.id, id));
    return scan;
  }

  async createScan(scan: InsertScan & { replicateId?: string; status?: string; modelUrl?: string; imageUrl: string }): Promise<Scan> {
    const [newScan] = await db.insert(scans).values(scan).returning();
    return newScan;
  }

  async updateScan(id: number, updates: Partial<Scan>): Promise<Scan> {
    const [updated] = await db.update(scans)
      .set(updates)
      .where(eq(scans.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
