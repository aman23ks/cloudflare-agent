import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import { ChatAgent } from "./agent";

// Initialize OpenAI client with Replit AI Integration env vars
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // ... existing routes
  
  // Threads
  app.get(api.threads.list.path, async (req, res) => {
    const threads = await storage.getThreads();
    res.json(threads);
  });

  app.post(api.threads.create.path, async (req, res) => {
    const thread = await storage.createThread({ title: "New Chat" });
    res.status(201).json(thread);
  });

  app.get(api.threads.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const thread = await storage.getThread(id);
    if (!thread) {
      return res.status(404).json({ message: "Thread not found" });
    }
    res.json(thread);
  });

  app.delete(api.threads.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteThread(id);
    res.status(204).send();
  });

  // Messages
  app.get(api.messages.list.path, async (req, res) => {
    const threadId = parseInt(req.params.threadId);
    const messages = await storage.getMessages(threadId);
    res.json(messages);
  });

  app.post(api.messages.create.path, async (req, res) => {
    const threadId = parseInt(req.params.threadId);
    try {
      const input = api.messages.create.input.parse(req.body);
      const message = await storage.createMessage({ ...input, threadId, role: "user" });
      res.status(201).json(message);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // Chat Interaction
  app.post(api.chat.submit.path, async (req, res) => {
    const threadId = parseInt(req.params.threadId);
    try {
      const { content } = api.chat.submit.input.parse(req.body);

      // 1. Save User Message
      const userMessage = await storage.createMessage({
        threadId,
        role: "user",
        content,
      });

      // 2. Fetch History
      const history = await storage.getMessages(threadId);
      const formattedHistory = history.map(m => ({
        role: m.role as "user" | "assistant" | "system",
        content: m.content,
      }));

      // 3. Call OpenAI
      const completion = await openai.chat.completions.create({
        model: "gpt-5.1", // Using the latest available model
        messages: [
          { role: "system", content: "You are a helpful assistant." },
          ...formattedHistory
        ],
      });

      const assistantContent = completion.choices[0].message.content || "I couldn't generate a response.";

      // 4. Save Assistant Message
      const assistantMessage = await storage.createMessage({
        threadId,
        role: "assistant",
        content: assistantContent,
      });

      // 5. Update Thread Title if it's the first exchange (optional enhancement)
      if (history.length <= 2) {
         // Simple heuristic: use first few words
         const title = content.substring(0, 30) + (content.length > 30 ? "..." : "");
         // We would need updateThread in storage, skipping for now to keep it simple
      }

      res.json({
        userMessage,
        assistantMessage,
      });

    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ message: "Failed to process chat request" });
    }
  });

  // Seed Data
  if (process.env.NODE_ENV !== "production") {
    const threads = await storage.getThreads();
    if (threads.length === 0) {
      console.log("Seeding database...");
      const t = await storage.createThread({ title: "Welcome Chat" });
      await storage.createMessage({
        threadId: t.id,
        role: "assistant",
        content: "Hello! I am your AI assistant. How can I help you today?",
      });
      console.log("Seeding complete.");
    }
  }

  return httpServer;
}
