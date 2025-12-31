import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import Twilio from "twilio";
import cron from "node-cron";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Twilio Client Setup
  // We use standard env vars or the ones requested by user
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_FROM_NUMBER;
  const grandmaNumber = process.env.GRANDMA_NUMBER;
  const domain = process.env.REPLIT_DOMAINS ? `https://${process.env.REPLIT_DOMAINS.split(',')[0]}` : null;

  let twilioClient: any;
  if (accountSid && authToken) {
    twilioClient = Twilio(accountSid, authToken);
  } else {
    console.warn("Twilio credentials not found. Calls will not be made.");
  }

  // Scheduler: Check every 60 seconds
  cron.schedule("* * * * *", async () => {
    console.log("Checking for due reminders...");
    if (!twilioClient || !fromNumber || !grandmaNumber || !domain) {
      console.log("Missing configuration for calls. Skipping.");
      return;
    }

    try {
      const dueReminders = await storage.getPendingRemindersDue(new Date());
      for (const reminder of dueReminders) {
        console.log(`Triggering call for reminder ${reminder.id}`);
        try {
          const call = await twilioClient.calls.create({
            url: `${domain}/voice/${reminder.id}`,
            to: grandmaNumber,
            from: fromNumber,
            statusCallback: `${domain}/status_callback`,
            statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
          });
          
          await storage.updateReminderStatus(reminder.id, "calling", call.sid);
        } catch (err) {
          console.error(`Failed to trigger call for reminder ${reminder.id}:`, err);
          await storage.updateReminderStatus(reminder.id, "failed");
        }
      }
    } catch (err) {
      console.error("Error in scheduler:", err);
    }
  });


  // API Routes
  app.get(api.reminders.list.path, async (req, res) => {
    const reminders = await storage.getReminders();
    res.json(reminders);
  });

  // Seed Data
  const existing = await storage.getReminders();
  if (existing.length === 0) {
    console.log("Seeding database...");
    const now = new Date();
    // Add a reminder for 5 minutes from now
    const futureTime = new Date(now.getTime() + 5 * 60000);
    await storage.createReminder({
      body: "Take your medication, grandma!",
      remindTime: futureTime,
    });
    console.log("Seeding complete.");
  }

  app.post(api.reminders.create.path, async (req, res) => {
    try {
      const input = api.reminders.create.input.parse(req.body);
      const reminder = await storage.createReminder(input);
      res.status(201).json(reminder);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.reminders.delete.path, async (req, res) => {
    await storage.deleteReminder(Number(req.params.id));
    res.status(204).send();
  });

  // Twilio Webhooks
  app.post("/voice/:id", async (req, res) => {
    const id = Number(req.params.id);
    const reminder = await storage.getReminder(id);

    const VoiceResponse = Twilio.twiml.VoiceResponse;
    const response = new VoiceResponse();

    if (reminder) {
      const message = reminder.body;
      // Repeat 3 times with pause as requested
      for (let i = 0; i < 3; i++) {
        response.say({ voice: 'alice' }, `Reminder: ${message}`);
        response.pause({ length: 1 });
      }
    } else {
      response.say("Sorry, I could not find the reminder.");
    }

    res.type("text/xml");
    res.send(response.toString());
  });

  app.post("/status_callback", async (req, res) => {
    // Handle Twilio status updates
    // Twilio sends form-encoded data
    const callSid = req.body.CallSid;
    const callStatus = req.body.CallStatus; // queued, ringing, in-progress, completed, busy, failed, no-answer
    
    console.log(`Twilio callback: ${callSid} status ${callStatus}`);
    
    // We'd ideally find the reminder by CallSid, but our storage interface currently doesn't support that easily
    // without scanning all. For MVP, we might skip precise status update from callback if we don't have ID,
    // OR we could update our storage to lookup by callSid.
    // For now, let's just log it. 
    // Real implementation would implement `getReminderByCallSid` in storage.
    
    res.status(200).send();
  });

  return httpServer;
}
