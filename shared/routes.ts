import { z } from "zod";
import { insertMessageSchema, insertThreadSchema, messages, threads } from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  threads: {
    list: {
      method: "GET" as const,
      path: "/api/threads",
      responses: {
        200: z.array(z.custom<typeof threads.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/threads",
      input: z.object({}).optional(), // No input needed to start a thread, or optional title
      responses: {
        201: z.custom<typeof threads.$inferSelect>(),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/threads/:id",
      responses: {
        200: z.custom<typeof threads.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/threads/:id",
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  messages: {
    list: {
      method: "GET" as const,
      path: "/api/threads/:threadId/messages",
      responses: {
        200: z.array(z.custom<typeof messages.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/threads/:threadId/messages",
      input: insertMessageSchema.omit({ threadId: true, role: true }).extend({
        content: z.string().min(1),
      }),
      responses: {
        201: z.custom<typeof messages.$inferSelect>(), // Returns the user message
        // The assistant response will be streamed or returned separately?
        // For simplicity in MVP, let's return the updated message list or just the user message
        // and let the client fetch the assistant response or handle streaming.
        // Actually, let's make it simple: POST creates user message, triggers AI, and returns both?
        // Or standard pattern: POST user message -> returns user message. 
        // Then client polls or listens? 
        // Better: POST returns the created user message.
        // And we might have a separate endpoint for "generate" or just handle it in background.
        // Let's stick to: POST saves user message.
        // We need an endpoint to get the assistant response or stream it.
        // For this MVP, let's do: POST /api/threads/:id/chat which takes user message and returns assistant message.
      },
    },
  },
  chat: {
    // innovative approach: specific endpoint for chat interaction
    submit: {
      method: "POST" as const,
      path: "/api/threads/:threadId/chat",
      input: z.object({
        content: z.string().min(1),
      }),
      responses: {
        200: z.object({
          userMessage: z.custom<typeof messages.$inferSelect>(),
          assistantMessage: z.custom<typeof messages.$inferSelect>(),
        }),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
