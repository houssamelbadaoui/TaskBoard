import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().max(2000).nullable().optional(),
  objectives: z.array(z.string().trim().min(1).max(150)).max(30).default([]),
  column: z.enum(["Ideas", "To do"]),
});
