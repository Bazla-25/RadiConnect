import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertMessageSchema, 
  insertQueueEntrySchema,
  insertFaqInteractionSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      const user = await storage.getUserByUsername(username);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Queue management
  app.get("/api/queue/:patientId", async (req, res) => {
    try {
      const { patientId } = req.params;
      const queueEntry = await storage.getQueueEntry(patientId);
      
      if (!queueEntry) {
        return res.status(404).json({ message: "Queue entry not found" });
      }
      
      res.json(queueEntry);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch queue status" });
    }
  });

  app.post("/api/queue", async (req, res) => {
    try {
      const validatedData = insertQueueEntrySchema.parse(req.body);
      const queueEntry = await storage.createQueueEntry(validatedData);
      res.json(queueEntry);
    } catch (error) {
      res.status(400).json({ message: "Invalid queue entry data" });
    }
  });

  app.put("/api/queue/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const updatedEntry = await storage.updateQueueEntry(id, updates);
      
      if (!updatedEntry) {
        return res.status(404).json({ message: "Queue entry not found" });
      }
      
      res.json(updatedEntry);
    } catch (error) {
      res.status(500).json({ message: "Failed to update queue entry" });
    }
  });

  // Messaging
  app.get("/api/conversations/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const conversations = await storage.getConversationsForUser(userId);
      
      // Get user details for each conversation
      const conversationsWithDetails = await Promise.all(
        conversations.map(async (conv) => {
          const otherUserId = conv.patientId === userId ? conv.staffId : conv.patientId;
          const otherUser = await storage.getUser(otherUserId);
          
          // Get unread message count
          const messages = await storage.getMessagesByConversation(conv.id);
          const unreadCount = messages.filter(msg => 
            msg.receiverId === userId && !msg.isRead
          ).length;
          
          return {
            ...conv,
            otherUser: otherUser ? { ...otherUser, password: undefined } : null,
            unreadCount,
            lastMessage: messages[messages.length - 1]
          };
        })
      );
      
      res.json(conversationsWithDetails);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.get("/api/messages/:conversationId", async (req, res) => {
    try {
      const { conversationId } = req.params;
      const messages = await storage.getMessagesByConversation(conversationId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/messages", async (req, res) => {
    try {
      const validatedData = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(validatedData);
      res.json(message);
    } catch (error) {
      res.status(400).json({ message: "Invalid message data" });
    }
  });

  app.put("/api/messages/:conversationId/read", async (req, res) => {
    try {
      const { conversationId } = req.params;
      const { userId } = req.body;
      await storage.markMessagesAsRead(conversationId, userId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to mark messages as read" });
    }
  });

  // Results
  app.get("/api/results/:patientId", async (req, res) => {
    try {
      const { patientId } = req.params;
      const results = await storage.getResultsForPatient(patientId);
      res.json(results);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch results" });
    }
  });

  // FAQ interactions
  app.post("/api/faq", async (req, res) => {
    try {
      const validatedData = insertFaqInteractionSchema.parse(req.body);
      const interaction = await storage.createFaqInteraction(validatedData);
      res.json(interaction);
    } catch (error) {
      res.status(400).json({ message: "Invalid FAQ interaction data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
