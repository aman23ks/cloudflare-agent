import { useEffect } from "react";
import { useLocation } from "wouter";
import { useThreads, useCreateThread } from "@/hooks/use-chat";
import { Loader2 } from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();
  const { data: threads, isLoading } = useThreads();
  const createThread = useCreateThread();

  // Redirect to most recent thread or create one if none exists
  useEffect(() => {
    if (isLoading) return;

    if (threads && threads.length > 0) {
      // Sort by ID desc (newest first) assuming ID increments
      // Ideally backend sorts, but let's be safe
      const latest = [...threads].sort((a, b) => b.id - a.id)[0];
      setLocation(`/thread/${latest.id}`);
    } else if (threads && threads.length === 0) {
      // No threads? Create one automatically
      createThread.mutate(undefined, {
        onSuccess: (newThread) => {
          if (newThread?.id) setLocation(`/thread/${newThread.id}`);
        }
      });
    }
  }, [threads, isLoading, setLocation, createThread]);

  return (
    <div className="h-screen w-full flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4 animate-in fade-in duration-700">
        <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
        </div>
        <p className="text-muted-foreground font-medium animate-pulse">Initializing workspace...</p>
      </div>
    </div>
  );
}
