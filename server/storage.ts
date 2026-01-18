import { db } from "./db";
import { questions, type InsertQuestion, type Question } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  // We can add methods here if we decide to save questions server-side later
  // For now it's mostly a pass-through or empty
  saveQuestion(question: InsertQuestion): Promise<Question>;
}

export class DatabaseStorage implements IStorage {
  async saveQuestion(question: InsertQuestion): Promise<Question> {
    const [saved] = await db.insert(questions).values(question).returning();
    return saved;
  }
}

export const storage = new DatabaseStorage();
