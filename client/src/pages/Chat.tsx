import { useParams } from "wouter";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { useThread, useMessages, useSendMessage } from "@/hooks/use-chat";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SendHorizontal, Loader2, Sparkles } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";

export default function Chat() {
  const { id } = useParams<{ id?: string }>();
  const threadId = id ? parseInt(id) : null;
  
  const { data: thread } = useThread(threadId);
  const { data: messages, isLoading: isLoadingMessages } = useMessages(threadId);
  const sendMessage = useSendMessage();
  
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, sendMessage.isPending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !threadId) return;

    sendMessage.mutate({ threadId, content: input });
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
      <AppSidebar currentThreadId={threadId ?? undefined} />
      
      <main className="flex-1 flex flex-col md:pl-[280px] h-screen relative">
        {/* Header */}
        <header className="h-16 border-b border-border/50 flex items-center px-6 md:px-8 bg-background/80 backdrop-blur-sm z-10 sticky top-0">
          <div className="ml-10 md:ml-0 flex flex-col">
            <h1 className="font-display font-semibold text-lg">
              {thread?.title || "New Conversation"}
            </h1>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-primary" /> 
              Powered by AI
            </span>
          </div>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          {!threadId ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6 max-w-2xl mx-auto">
              <div className="h-20 w-20 bg-gradient-to-br from-primary to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-primary/30 mb-4 animate-in zoom-in duration-500">
                <Sparkles className="h-10 w-10 text-white" />
              </div>
              <h2 className="text-3xl font-display font-bold tracking-tight">
                How can I help you today?
              </h2>
              <p className="text-muted-foreground text-lg max-w-md leading-relaxed">
                Select a conversation from the sidebar or start a new one to begin chatting with the AI.
              </p>
            </div>
          ) : isLoadingMessages ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : messages?.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50">
              <p>No messages yet.</p>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto w-full space-y-6 pb-4">
              {messages?.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
              
              {sendMessage.isPending && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex w-full gap-4 p-4 md:p-6"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted border border-border shadow-sm">
                    <Sparkles className="h-5 w-5 animate-pulse text-primary" />
                  </div>
                  <div className="flex items-center gap-1.5 px-4 py-3 bg-card rounded-2xl border border-border/50 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-primary/40 animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-2 h-2 rounded-full bg-primary/40 animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-2 h-2 rounded-full bg-primary/40 animate-bounce"></span>
                  </div>
                </motion.div>
              )}
              <div ref={scrollRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        {threadId && (
          <div className="p-4 md:p-6 bg-gradient-to-t from-background via-background to-transparent pb-8">
            <div className="max-w-3xl mx-auto relative group">
              <form 
                onSubmit={handleSubmit}
                className="relative flex items-end gap-2 bg-card p-2 rounded-2xl border border-border shadow-lg shadow-black/5 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all duration-300"
              >
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a message..."
                  className="min-h-[50px] max-h-[200px] w-full resize-none border-0 bg-transparent focus-visible:ring-0 px-4 py-3 shadow-none text-base"
                />
                <Button 
                  type="submit" 
                  size="icon"
                  disabled={!input.trim() || sendMessage.isPending}
                  className="h-10 w-10 shrink-0 rounded-xl mb-1 mr-1 transition-all duration-300"
                >
                  {sendMessage.isPending ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <SendHorizontal className="h-5 w-5" />
                  )}
                </Button>
              </form>
              <div className="text-center mt-3">
                 <p className="text-[10px] text-muted-foreground">
                   AI can make mistakes. Please verify important information.
                 </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
