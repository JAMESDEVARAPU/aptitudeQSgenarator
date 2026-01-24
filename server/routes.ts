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
      const batchSize = 10;
      const batches = Math.ceil(count / batchSize);
      let allQuestions: any[] = [];

      for (let i = 0; i < batches; i++) {
        const currentBatchCount = Math.min(batchSize, count - (i * batchSize));
        const prompt = `You are an expert aptitude test setter for software engineering roles. Generate ${currentBatchCount} unique multiple-choice aptitude questions.
        
        Parameters:
        - Topics: ${topics.join(", ")}
        - Difficulty: ${difficulty}
        - Target: Software Job Preparation (similar to TCS, Infosys, Amazon, etc.)
        
        Requirements:
        1. Return ONLY a valid JSON array of objects.
        2. Each object must have:
           - "question": string (the question text)
           - "options": array of 4 strings (the multiple choice options)
           - "correctAnswer": string (must be exactly one of the options)
           - "explanation": string (brief explanation of the solution)
        3. CRITICAL: Ensure every question is unique and substantially different from the others. No duplicates.
        4. For topics like "Square Root", "Simplification", "Surds", use mathematical reasoning.
        5. For "Logical Reasoning" or "Figure" related topics, describe the visual pattern or logic clearly in text.
        6. Ensure the questions are relevant to the selected topics and match the difficulty level.
        7. Do not include any markdown formatting (like \`\`\`json) in the response, just the raw JSON string.
        `;

        const response = await anthropic.messages.create({
          model: "claude-sonnet-4-5",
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

        const generatedData = JSON.parse(jsonStr);
        allQuestions = [...allQuestions, ...generatedData];
      }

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
