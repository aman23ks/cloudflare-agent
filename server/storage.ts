import { db } from "./db";
import { eq, desc, asc } from "drizzle-orm";
import { 
  threads, messages, 
  type Thread, type InsertThread, 
  type Message, type InsertMessage 
} from "@shared/schema";

export interface IStorage {
  createThread(thread: InsertThread): Promise<Thread>;
  getThread(id: number): Promise<Thread | undefined>;
  getThreads(): Promise<Thread[]>;
  deleteThread(id: number): Promise<void>;

  createMessage(message: InsertMessage): Promise<Message>;
  getMessages(threadId: number): Promise<Message[]>;
}

export class DatabaseStorage implements IStorage {
  async createThread(thread: InsertThread): Promise<Thread> {
    const [newThread] = await db.insert(threads).values(thread).returning();
    return newThread;
  }

  async getThread(id: number): Promise<Thread | undefined> {
    const [thread] = await db.select().from(threads).where(eq(threads.id, id));
    return thread;
  }

  async getThreads(): Promise<Thread[]> {
    return await db.select().from(threads).orderBy(desc(threads.createdAt));
  }

  async deleteThread(id: number): Promise<void> {
    await db.delete(threads).where(eq(threads.id, id));
    // Messages should cascade delete if foreign key set, but schema didn't explicit it in my version
    // explicit delete to be safe or update schema. 
    // My schema definition for messages didn't have .references(...) with cascade.
    // I'll add manual delete here.
    await db.delete(messages).where(eq(messages.threadId, id));
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async getMessages(threadId: number): Promise<Message[]> {
    return await db.select().from(messages)
      .where(eq(messages.threadId, threadId))
      .orderBy(asc(messages.createdAt));
  }
}

export const storage = new DatabaseStorage();
