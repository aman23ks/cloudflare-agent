import { Agent, type AgentNamespace } from "agents";

/**
 * ChatAgent handles the state and logic for a specific chat thread.
 * It leverages the Cloudflare Agents SDK for persistent state and communication.
 * 
 * Note: This implementation follows the pattern from https://developers.cloudflare.com/agents/
 * In a real Workers environment, this would run on Durable Objects.
 */
export class ChatAgent extends Agent {
  // Built-in state management via this.setState and this.sql
  // Built-in scheduling via this.schedule
  
  async onConnect() {
    console.log("Client connected to ChatAgent");
    // You can send initial state to the client here
    this.broadcast(JSON.stringify({ 
      type: "status", 
      status: "connected",
      timestamp: new Date().toISOString()
    }));
  }

  async onMessage(message: string) {
    try {
      const data = JSON.parse(message);
      
      if (data.type === "chat") {
        // 1. Persist message to Agent's internal SQL (if in real DO environment)
        // this.sql`INSERT INTO messages (role, content) VALUES ('user', ${data.content})`;

        // 2. Broadcast to all connected clients (real-time sync)
        this.broadcast(JSON.stringify({
          type: "message",
          role: "user",
          content: data.content
        }));

        // 3. Coordinate AI response (simplified for demonstration)
        const response = "Agent received: " + data.content;
        
        // 4. Broadcast AI response
        this.broadcast(JSON.stringify({
          type: "message",
          role: "assistant",
          content: response
        }));
      }
    } catch (e) {
      console.error("Failed to parse agent message:", e);
    }
  }
}
