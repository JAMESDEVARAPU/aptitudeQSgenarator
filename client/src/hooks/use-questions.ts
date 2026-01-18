import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";

// Re-export types for use in components
export type GenerateQuestionsInput = z.infer<typeof api.questions.generate.input>;
export type GeneratedQuestion = z.infer<typeof api.questions.generate.responses[200]>[number];

export function useGenerateQuestions() {
  return useMutation({
    mutationFn: async (data: GenerateQuestionsInput) => {
      const res = await fetch(api.questions.generate.path, {
        method: api.questions.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to generate questions");
      }

      return api.questions.generate.responses[200].parse(await res.json());
    },
  });
}
