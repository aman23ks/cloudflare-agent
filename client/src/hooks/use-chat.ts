import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { InsertMessage, Message, Thread } from "@shared/schema";

export function useThreads() {
  return useQuery({
    queryKey: [api.threads.list.path],
    queryFn: async () => {
      const res = await fetch(api.threads.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch threads");
      return api.threads.list.responses[200].parse(await res.json());
    },
  });
}

export function useThread(id: number | null) {
  return useQuery({
    queryKey: [api.threads.get.path, id],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.threads.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch thread");
      return api.threads.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateThread() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.threads.create.path, {
        method: api.threads.create.method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) throw new Error("Failed to create thread");
      return api.threads.create.responses[201].parse(await res.json());
    },
    onSuccess: (newThread) => {
      queryClient.invalidateQueries({ queryKey: [api.threads.list.path] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create a new chat.",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteThread() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.threads.delete.path, { id });
      const res = await fetch(url, {
        method: api.threads.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete thread");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.threads.list.path] });
      toast({
        title: "Deleted",
        description: "Chat history deleted.",
      });
    },
  });
}

export function useMessages(threadId: number | null) {
  return useQuery({
    queryKey: [api.messages.list.path, threadId],
    enabled: !!threadId,
    queryFn: async () => {
      if (!threadId) return [];
      const url = buildUrl(api.messages.list.path, { threadId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch messages");
      return api.messages.list.responses[200].parse(await res.json());
    },
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ threadId, content }: { threadId: number; content: string }) => {
      const url = buildUrl(api.chat.submit.path, { threadId });
      const res = await fetch(url, {
        method: api.chat.submit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to send message");
      return api.chat.submit.responses[200].parse(await res.json());
    },
    onSuccess: (data, variables) => {
      // Invalidate messages query to refresh list
      queryClient.invalidateQueries({ 
        queryKey: [api.messages.list.path, variables.threadId] 
      });
      
      // Also invalidate thread list in case the title was updated (if backend does that) or last active timestamp
      queryClient.invalidateQueries({
        queryKey: [api.threads.list.path]
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });
}
