import { type User, type InsertUser, type DetectionResult, type InsertDetectionResult, type Feedback, type InsertFeedback, type ModelPerformance } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createDetectionResult(result: InsertDetectionResult): Promise<DetectionResult>;
  getDetectionResults(userId?: string): Promise<DetectionResult[]>;
  getDetectionResult(id: string): Promise<DetectionResult | undefined>;
  getDetectionStats(userId?: string): Promise<{
    total: number;
    safe: number;
    suspicious: number;
    highRisk: number;
  }>;
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  getFeedback(detectionResultId: string): Promise<Feedback[]>;
  getAllFeedback(): Promise<Feedback[]>;
  getModelPerformance(modelVersion?: string): Promise<ModelPerformance[]>;
  createModelPerformance(performance: Omit<ModelPerformance, 'id' | 'trainingDate'>): Promise<ModelPerformance>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private detectionResults: Map<string, DetectionResult>;
  private feedback: Map<string, Feedback>;
  private modelPerformance: Map<string, ModelPerformance>;

  constructor() {
    this.users = new Map();
    this.detectionResults = new Map();
    this.feedback = new Map();
    this.modelPerformance = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      isAdmin: false,
      createdAt: new Date() 
    };
    this.users.set(id, user);
    return user;
  }

  async createDetectionResult(insertResult: InsertDetectionResult): Promise<DetectionResult> {
    const id = randomUUID();
    const result: DetectionResult = {
      ...insertResult,
      id,
      userId: insertResult.userId || null,
      modelVersion: insertResult.modelVersion || 'hybrid-v1',
      highlightedContent: insertResult.highlightedContent || null,
      flaggedTerms: insertResult.flaggedTerms || [],
      createdAt: new Date(),
    };
    this.detectionResults.set(id, result);
    return result;
  }

  async getDetectionResults(userId?: string): Promise<DetectionResult[]> {
    let results = Array.from(this.detectionResults.values());
    if (userId) {
      results = results.filter(r => r.userId === userId);
    }
    return results.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getDetectionResult(id: string): Promise<DetectionResult | undefined> {
    return this.detectionResults.get(id);
  }

  async getDetectionStats(userId?: string): Promise<{
    total: number;
    safe: number;
    suspicious: number;
    highRisk: number;
  }> {
    let results = Array.from(this.detectionResults.values());
    if (userId) {
      results = results.filter(r => r.userId === userId);
    }
    const total = results.length;
    const safe = results.filter(r => r.classification === "Safe").length;
    const suspicious = results.filter(r => r.classification === "Suspicious").length;
    const highRisk = results.filter(r => r.classification === "High Risk").length;

    return { total, safe, suspicious, highRisk };
  }

  async createFeedback(insertFeedback: InsertFeedback): Promise<Feedback> {
    const id = randomUUID();
    const feedback: Feedback = {
      ...insertFeedback,
      id,
      userId: insertFeedback.userId || null,
      actualClassification: insertFeedback.actualClassification || null,
      comments: insertFeedback.comments || null,
      createdAt: new Date(),
    };
    this.feedback.set(id, feedback);
    return feedback;
  }

  async getFeedback(detectionResultId: string): Promise<Feedback[]> {
    return Array.from(this.feedback.values()).filter(
      f => f.detectionResultId === detectionResultId
    );
  }

  async getAllFeedback(): Promise<Feedback[]> {
    return Array.from(this.feedback.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async getModelPerformance(modelVersion?: string): Promise<ModelPerformance[]> {
    let performance = Array.from(this.modelPerformance.values());
    if (modelVersion) {
      performance = performance.filter(p => p.modelVersion === modelVersion);
    }
    return performance.sort((a, b) => b.trainingDate.getTime() - a.trainingDate.getTime());
  }

  async createModelPerformance(insertPerformance: Omit<ModelPerformance, 'id' | 'trainingDate'>): Promise<ModelPerformance> {
    const id = randomUUID();
    const performance: ModelPerformance = {
      ...insertPerformance,
      id,
      trainingDate: new Date(),
    };
    this.modelPerformance.set(id, performance);
    return performance;
  }
}

export const storage = new MemStorage();
