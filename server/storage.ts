import { db } from "./db";
import { reminders, type Reminder, type InsertReminder } from "@shared/schema";
import { eq, lt, and } from "drizzle-orm";

export interface IStorage {
  getReminders(): Promise<Reminder[]>;
  getPendingRemindersDue(now: Date): Promise<Reminder[]>;
  getReminder(id: number): Promise<Reminder | undefined>;
  createReminder(reminder: InsertReminder): Promise<Reminder>;
  deleteReminder(id: number): Promise<void>;
  updateReminderStatus(id: number, status: string, callSid?: string): Promise<Reminder>;
}

export class DatabaseStorage implements IStorage {
  async getReminders(): Promise<Reminder[]> {
    return await db.select().from(reminders).orderBy(reminders.remindTime);
  }

  async getPendingRemindersDue(now: Date): Promise<Reminder[]> {
    return await db
      .select()
      .from(reminders)
      .where(
        and(
          lt(reminders.remindTime, now),
          eq(reminders.status, "pending")
        )
      );
  }

  async getReminder(id: number): Promise<Reminder | undefined> {
    const [reminder] = await db.select().from(reminders).where(eq(reminders.id, id));
    return reminder;
  }

  async createReminder(insertReminder: InsertReminder): Promise<Reminder> {
    const [reminder] = await db
      .insert(reminders)
      .values(insertReminder)
      .returning();
    return reminder;
  }

  async deleteReminder(id: number): Promise<void> {
    await db.delete(reminders).where(eq(reminders.id, id));
  }

  async updateReminderStatus(id: number, status: string, callSid?: string): Promise<Reminder> {
    const values: any = { status };
    if (callSid) values.twilioCallSid = callSid;
    
    const [updated] = await db
      .update(reminders)
      .set(values)
      .where(eq(reminders.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
