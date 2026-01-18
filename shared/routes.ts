import { z } from 'zod';
import { questionContentSchema } from './schema';

export const api = {
  questions: {
    generate: {
      method: 'POST' as const,
      path: '/api/questions/generate',
      input: z.object({
        topics: z.array(z.string()).min(1),
        difficulty: z.enum(['Easy', 'Medium', 'Hard']),
        count: z.number().min(1).max(20),
      }),
      responses: {
        200: z.array(z.object({
          topic: z.string(),
          difficulty: z.string(),
          content: questionContentSchema
        })),
        500: z.object({
          message: z.string(),
        })
      },
    },
  },
};
