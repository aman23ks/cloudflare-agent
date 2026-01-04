import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useThreads, useCreateThread, useDeleteThread } from "@/hooks/use-chat";
import { Plus, MessageSquare, Trash2, Menu } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface SidebarContentProps {
  currentThreadId?: number;
  onSelect?: () => void;
}

function SidebarContent({ currentThreadId, onSelect }: SidebarContentProps) {
  const { data: threads, isLoading } = useThreads();
  const createThread = useCreateThread();
  const deleteThread = useDeleteThread();

  const handleCreate = async () => {
    const newThread = await createThread.mutateAsync();
    // Wouter navigation if needed, or just let the query update
    // But we need to switch to the new thread URL
    if (newThread?.id) {
       window.location.href = `/thread/${newThread.id}`;
    }
    if (onSelect) onSelect();
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this conversation?")) {
      deleteThread.mutate(id);
    }
  };

  return (
    <div className="flex h-full flex-col bg-muted/30 border-r border-border/50">
      <div className="p-4 border-b border-border/20">
        <div className="flex items-center gap-2 mb-6 px-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">AI Assistant</span>
        </div>
        
        <Button 
          onClick={handleCreate} 
          disabled={createThread.isPending}
          className="w-full justify-start gap-2 shadow-sm" 
          size="lg"
        >
          <Plus className="h-5 w-5" />
          {createThread.isPending ? "Creating..." : "New Chat"}
        </Button>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <div className="space-y-1">
          {isLoading ? (
            <div className="space-y-2 p-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 rounded-lg bg-muted animate-pulse" />
              ))}
            </div>
          ) : threads?.length === 0 ? (
            <div className="text-center py-10 px-4 text-muted-foreground text-sm">
              <p>No conversations yet.</p>
              <p>Start a new chat to begin.</p>
            </div>
          ) : (
            <AnimatePresence>
              {threads?.map((thread) => (
                <motion.div
                  key={thread.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  <Link 
                    href={`/thread/${thread.id}`}
                    onClick={onSelect}
                    className={cn(
                      "group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 hover:bg-accent hover:text-accent-foreground",
                      currentThreadId === thread.id 
                        ? "bg-white dark:bg-accent shadow-sm ring-1 ring-border" 
                        : "text-muted-foreground"
                    )}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <MessageSquare className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        currentThreadId === thread.id ? "text-primary" : "text-muted-foreground/50 group-hover:text-primary/70"
                      )} />
                      <span className="truncate">
                        {thread.title || `Conversation ${thread.id}`}
                      </span>
                    </div>
                    
                    <button
                      onClick={(e) => handleDelete(e, thread.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/10 hover:text-destructive rounded transition-all"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </ScrollArea>
      
      <div className="p-4 border-t border-border/20">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-card border border-border/50 shadow-sm">
          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-400 to-emerald-400" />
          <div className="flex flex-col">
            <span className="text-xs font-semibold">Demo User</span>
            <span className="text-[10px] text-muted-foreground">Pro Plan</span>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Bot } from "lucide-react";

export function AppSidebar({ currentThreadId }: { currentThreadId?: number }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-[280px] h-screen fixed left-0 top-0">
        <SidebarContent currentThreadId={currentThreadId} />
      </div>

      {/* Mobile Sidebar Trigger */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="shadow-md">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-[280px]">
            <SidebarContent currentThreadId={currentThreadId} onSelect={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
