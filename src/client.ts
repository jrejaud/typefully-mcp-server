import axios, { AxiosInstance } from 'axios';
import { 
  CreateDraftRequest, 
  Draft, 
  TypefullyConfig,
  CreateDraftRequestSchema,
  GetDraftsResponseSchema 
} from './types.js';

export class TypefullyClient {
  private client: AxiosInstance;

  constructor(config: TypefullyConfig) {
    this.client = axios.create({
      baseURL: config.baseUrl || 'https://api.typefully.com/v1',
      headers: {
        'X-API-KEY': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async createDraft(request: CreateDraftRequest): Promise<Draft> {
    const validatedRequest = CreateDraftRequestSchema.parse(request);
    
    const response = await this.client.post('/drafts/', validatedRequest);
    return response.data;
  }

  async getScheduledDrafts(): Promise<Draft[]> {
    const response = await this.client.get('/drafts/recently-scheduled/');
    const validatedResponse = GetDraftsResponseSchema.parse(response.data);
    return validatedResponse.drafts;
  }

  async getPublishedDrafts(): Promise<Draft[]> {
    const response = await this.client.get('/drafts/recently-published/');
    const validatedResponse = GetDraftsResponseSchema.parse(response.data);
    return validatedResponse.drafts;
  }
}