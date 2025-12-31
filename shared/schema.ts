import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const reminders = pgTable("reminders", {
  id: serial("id").primaryKey(),
  body: text("body").notNull(),
  remindTime: timestamp("remind_time").notNull(),
  status: text("status").notNull().default("pending"), // pending, calling, completed, failed, no_answer
  twilioCallSid: text("twilio_call_sid"),
});

export const insertReminderSchema = createInsertSchema(reminders).omit({
  id: true,
  status: true,
  twilioCallSid: true
});

export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = z.infer<typeof insertReminderSchema>;
