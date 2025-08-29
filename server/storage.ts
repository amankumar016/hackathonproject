import { type User, type InsertUser, type DetectionResult, type InsertDetectionResult } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createDetectionResult(result: InsertDetectionResult): Promise<DetectionResult>;
  getDetectionResults(): Promise<DetectionResult[]>;
  getDetectionStats(): Promise<{
    total: number;
    safe: number;
    suspicious: number;
    highRisk: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private detectionResults: Map<string, DetectionResult>;

  constructor() {
    this.users = new Map();
    this.detectionResults = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createDetectionResult(insertResult: InsertDetectionResult): Promise<DetectionResult> {
    const id = randomUUID();
    const result: DetectionResult = {
      ...insertResult,
      id,
      createdAt: new Date(),
    };
    this.detectionResults.set(id, result);
    return result;
  }

  async getDetectionResults(): Promise<DetectionResult[]> {
    return Array.from(this.detectionResults.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async getDetectionStats(): Promise<{
    total: number;
    safe: number;
    suspicious: number;
    highRisk: number;
  }> {
    const results = Array.from(this.detectionResults.values());
    const total = results.length;
    const safe = results.filter(r => r.classification === "Safe").length;
    const suspicious = results.filter(r => r.classification === "Suspicious").length;
    const highRisk = results.filter(r => r.classification === "High Risk").length;

    return { total, safe, suspicious, highRisk };
  }
}

export const storage = new MemStorage();
