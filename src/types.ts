import { z } from 'zod';

export const CreateDraftRequestSchema = z.object({
  content: z.string().min(1, 'Content is required'),
  threadify: z.boolean().optional(),
  'schedule-date': z.string().optional(),
  auto_retweet_enabled: z.boolean().optional(),
  auto_plug_enabled: z.boolean().optional(),
});

export const DraftSchema = z.object({
  id: z.string(),
  content: z.string(),
  scheduled_date: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  share_url: z.string().optional(),
  auto_retweet_enabled: z.boolean().optional(),
  auto_plug_enabled: z.boolean().optional(),
});

export const GetDraftsResponseSchema = z.object({
  drafts: z.array(DraftSchema),
});

export type CreateDraftRequest = z.infer<typeof CreateDraftRequestSchema>;
export type Draft = z.infer<typeof DraftSchema>;
export type GetDraftsResponse = z.infer<typeof GetDraftsResponseSchema>;

export interface TypefullyConfig {
  apiKey: string;
  baseUrl?: string;
}