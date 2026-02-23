import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import Anthropic from "@anthropic-ai/sdk";
import { questionContentSchema } from "@shared/schema";

// Initialize Anthropic client with Replit AI Integration env vars
const anthropic = new Anthropic({
  apiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post(api.questions.generate.path, async (req, res) => {
    try {
      const { topics, difficulty, count } = api.questions.generate.input.parse(req.body);

      // Process in smaller batches for large counts to avoid token limits and truncation
      const batchSize = 20; // Increased batch size for speed
      const batches = Math.ceil(count / batchSize);
      let allQuestions: any[] = [];

      // Run batches in parallel for speed
      const batchPromises = Array.from({ length: batches }).map(async (_, i) => {
        const currentBatchCount = Math.min(batchSize, count - (i * batchSize));
        const prompt = `You are an expert aptitude test setter specializing in the TCS NQT (National Qualifier Test). 
        Generate ${currentBatchCount} highly accurate multiple-choice aptitude questions that are EXACTLY like those found in recent TCS NQT previous year papers (2023-2025).
        
        Parameters:
        - Topics: ${topics.join(", ")}
        - Difficulty: ${difficulty}
        - Exam Pattern: TCS NQT (Numerical Ability, Verbal Ability, Reasoning Ability)
        
        Requirements:
        1. Return ONLY a valid JSON array of objects.
        2. Each object must have:
           - "question": string (Professional, exam-style phrasing. Use actual values and scenarios seen in TCS NQT)
           - "options": array of exactly 4 strings (Must follow the specific trap patterns used in TCS exams)
           - "correctAnswer": string (MUST be mathematically verified and match one option exactly)
           - "explanation": string (Step-by-step derivation using the short-cut methods typically taught for TCS NQT)
        3. CRITICAL: Reference specific question types like:
           - Numerical: Statistics (Mean/Median/Mode), Elementary Statistics, Mensuration, Number System (Divisibility rules, Unit digit), P&L, Time & Work.
           - Verbal: Cloze test, Sentence completion, Reading comprehension style short passages.
           - Reasoning: Visual reasoning, Data Sufficiency, Syllogisms, Statement & Assumptions.
        4. Focus on high-frequency TCS NQT topics.
        5. Do not include any markdown formatting.
        `;

        const response = await anthropic.messages.create({
          model: "claude-3-5-haiku-20241022", // Switched to Haiku for much faster generation
          max_tokens: 4096,
          messages: [{ role: "user", content: prompt }],
        });

        const content = response.content[0];
        if (content.type !== 'text') {
          throw new Error("Unexpected response type from AI");
        }

        let jsonStr = content.text.trim();
        if (jsonStr.startsWith('```json')) {
          jsonStr = jsonStr.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        } else if (jsonStr.startsWith('```')) {
          jsonStr = jsonStr.replace(/^```\s*/, '').replace(/\s*```$/, '');
        }

        return JSON.parse(jsonStr);
      });

      const results = await Promise.all(batchPromises);
      allQuestions = results.flat();

      const validationSchema = z.array(questionContentSchema);
      const validatedQuestions = validationSchema.parse(allQuestions);

      const responseData = validatedQuestions.map(q => ({
        topic: topics.length === 1 ? topics[0] : "Mixed",
        difficulty,
        content: q
      }));

      res.json(responseData);
    } catch (err) {
      console.error("Error generating questions:", err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: "Invalid request parameters",
          details: err.errors
        });
      }
      res.status(500).json({ message: "Failed to generate questions. Please try again." });
    }
  });

  return httpServer;
}
