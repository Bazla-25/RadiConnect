import { 
  type User, 
  type InsertUser, 
  type QueueEntry, 
  type InsertQueueEntry,
  type Message,
  type InsertMessage,
  type Conversation,
  type InsertConversation,
  type Result,
  type InsertResult,
  type FaqInteraction,
  type InsertFaqInteraction
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Queue
  getQueueEntry(patientId: string): Promise<QueueEntry | undefined>;
  createQueueEntry(entry: InsertQueueEntry): Promise<QueueEntry>;
  updateQueueEntry(id: string, updates: Partial<QueueEntry>): Promise<QueueEntry | undefined>;
  getAllQueueEntries(): Promise<QueueEntry[]>;
  
  // Messages
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesByConversation(conversationId: string): Promise<Message[]>;
  markMessagesAsRead(conversationId: string, userId: string): Promise<void>;
  
  // Conversations
  getConversation(patientId: string, staffId: string): Promise<Conversation | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  getConversationsForUser(userId: string): Promise<Conversation[]>;
  
  // Results
  getResultsForPatient(patientId: string): Promise<Result[]>;
  createResult(result: InsertResult): Promise<Result>;
  
  // FAQ
  createFaqInteraction(interaction: InsertFaqInteraction): Promise<FaqInteraction>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private queueEntries: Map<string, QueueEntry>;
  private messages: Map<string, Message>;
  private conversations: Map<string, Conversation>;
  private results: Map<string, Result>;
  private faqInteractions: Map<string, FaqInteraction>;

  constructor() {
    this.users = new Map();
    this.queueEntries = new Map();
    this.messages = new Map();
    this.conversations = new Map();
    this.results = new Map();
    this.faqInteractions = new Map();
    
    this.initializeData();
  }

  private initializeData() {
    // Create sample user
    const patientUser: User = {
      id: "patient-1",
      username: "sarah.johnson",
      password: "password123",
      name: "Sarah Johnson",
      role: "patient",
      patientId: "RD-2024-0156"
    };
    
    const doctorUser: User = {
      id: "doctor-1",
      username: "dr.martinez",
      password: "password123",
      name: "Dr. Martinez",
      role: "doctor",
      patientId: null
    };
    
    this.users.set(patientUser.id, patientUser);
    this.users.set(doctorUser.id, doctorUser);
    
    // Create sample queue entry
    const queueEntry: QueueEntry = {
      id: "queue-1",
      patientId: "RD-2024-0156",
      procedure: "Chest X-Ray",
      position: 7,
      estimatedWait: 25,
      status: "waiting",
      appointmentTime: "2:45 PM",
      createdAt: new Date()
    };
    
    this.queueEntries.set(queueEntry.id, queueEntry);
    
    // Create sample conversation
    const conversation: Conversation = {
      id: "conv-1",
      patientId: "patient-1",
      staffId: "doctor-1",
      lastMessageAt: new Date()
    };
    
    this.conversations.set(conversation.id, conversation);
    
    // Create sample messages
    const messages: Message[] = [
      {
        id: "msg-1",
        conversationId: "conv-1",
        senderId: "doctor-1",
        receiverId: "patient-1",
        content: "Good morning Sarah! Just a reminder to arrive 15 minutes early for your chest X-ray appointment today. Please bring your ID and insurance card.",
        timestamp: new Date(Date.now() - 1800000), // 30 min ago
        isRead: false
      },
      {
        id: "msg-2",
        conversationId: "conv-1",
        senderId: "patient-1",
        receiverId: "doctor-1",
        content: "Thank you! I'll be there on time. Do I need to change into a gown?",
        timestamp: new Date(Date.now() - 1500000), // 25 min ago
        isRead: true
      },
      {
        id: "msg-3",
        conversationId: "conv-1",
        senderId: "doctor-1",
        receiverId: "patient-1",
        content: "Yes, you'll need to change into a hospital gown that opens in the back. Please remove any jewelry, especially necklaces, before the procedure.",
        timestamp: new Date(Date.now() - 1200000), // 20 min ago
        isRead: false
      }
    ];
    
    messages.forEach(msg => this.messages.set(msg.id, msg));
    
    // Create sample result
    const result: Result = {
      id: "result-1",
      patientId: "RD-2024-0156",
      procedure: "Chest X-Ray",
      status: "normal",
      reportDate: "March 15, 2024",
      technicalReport: "EXAMINATION: Chest X-Ray (PA and Lateral)\nINDICATION: Routine screening\n\nFINDINGS:\n- Lungs are clear bilaterally with no evidence of consolidation, pleural effusion, or pneumothorax\n- Cardiac silhouette is normal in size and contour\n- Mediastinal structures appear normal\n- Bony structures show no acute abnormalities\n\nIMPRESSION: Normal chest radiograph.",
      plainLanguageSummary: "Your chest X-ray shows normal, healthy lungs with no signs of infection, fluid, or abnormal growths. Your heart size appears normal, and the bones in your chest area look healthy. No follow-up imaging is needed at this time.",
      doctorName: "Dr. Martinez",
      createdAt: new Date()
    };
    
    this.results.set(result.id, result);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      role: insertUser.role || "patient"
    };
    this.users.set(id, user);
    return user;
  }

  async getQueueEntry(patientId: string): Promise<QueueEntry | undefined> {
    return Array.from(this.queueEntries.values()).find(entry => entry.patientId === patientId);
  }

  async createQueueEntry(insertEntry: InsertQueueEntry): Promise<QueueEntry> {
    const id = randomUUID();
    const entry: QueueEntry = { 
      ...insertEntry, 
      id, 
      status: insertEntry.status || "waiting",
      createdAt: new Date() 
    };
    this.queueEntries.set(id, entry);
    return entry;
  }

  async updateQueueEntry(id: string, updates: Partial<QueueEntry>): Promise<QueueEntry | undefined> {
    const entry = this.queueEntries.get(id);
    if (!entry) return undefined;
    
    const updatedEntry = { ...entry, ...updates };
    this.queueEntries.set(id, updatedEntry);
    return updatedEntry;
  }

  async getAllQueueEntries(): Promise<QueueEntry[]> {
    return Array.from(this.queueEntries.values());
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = { 
      ...insertMessage, 
      id, 
      timestamp: new Date(),
      isRead: false
    };
    this.messages.set(id, message);
    
    // Update conversation last message time
    const conversation = this.conversations.get(insertMessage.conversationId);
    if (conversation) {
      conversation.lastMessageAt = new Date();
      this.conversations.set(conversation.id, conversation);
    }
    
    return message;
  }

  async getMessagesByConversation(conversationId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(msg => msg.conversationId === conversationId)
      .sort((a, b) => (a.timestamp || new Date()).getTime() - (b.timestamp || new Date()).getTime());
  }

  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    const messages = Array.from(this.messages.values())
      .filter(msg => msg.conversationId === conversationId && msg.receiverId === userId);
    
    messages.forEach(msg => {
      msg.isRead = true;
      this.messages.set(msg.id, msg);
    });
  }

  async getConversation(patientId: string, staffId: string): Promise<Conversation | undefined> {
    return Array.from(this.conversations.values())
      .find(conv => conv.patientId === patientId && conv.staffId === staffId);
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const conversation: Conversation = { 
      ...insertConversation, 
      id, 
      lastMessageAt: new Date() 
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async getConversationsForUser(userId: string): Promise<Conversation[]> {
    return Array.from(this.conversations.values())
      .filter(conv => conv.patientId === userId || conv.staffId === userId)
      .sort((a, b) => (b.lastMessageAt || new Date()).getTime() - (a.lastMessageAt || new Date()).getTime());
  }

  async getResultsForPatient(patientId: string): Promise<Result[]> {
    return Array.from(this.results.values())
      .filter(result => result.patientId === patientId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async createResult(insertResult: InsertResult): Promise<Result> {
    const id = randomUUID();
    const result: Result = { 
      ...insertResult, 
      id, 
      status: insertResult.status || "normal",
      createdAt: new Date() 
    };
    this.results.set(id, result);
    return result;
  }

  async createFaqInteraction(insertInteraction: InsertFaqInteraction): Promise<FaqInteraction> {
    const id = randomUUID();
    const interaction: FaqInteraction = { 
      ...insertInteraction, 
      id, 
      timestamp: new Date() 
    };
    this.faqInteractions.set(id, interaction);
    return interaction;
  }
}

export const storage = new MemStorage();
