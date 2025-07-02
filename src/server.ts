import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import { TypefullyClient } from './client.js';
import { CreateDraftRequest } from './types.js';

export class TypefullyMCPServer {
  private server: Server;
  private client: TypefullyClient;

  constructor(apiKey: string) {
    this.server = new Server(
      {
        name: 'typefully-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.client = new TypefullyClient({ apiKey });
    this.setupHandlers();
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'create_draft',
            description: 'Create a new draft on Typefully. Supports single tweets and threads.',
            inputSchema: {
              type: 'object',
              properties: {
                content: {
                  type: 'string',
                  description: 'The content of the tweet or thread. Use 4 consecutive newlines (\\n\\n\\n\\n) to separate tweets in a thread.',
                },
                threadify: {
                  type: 'boolean',
                  description: 'Automatically split content into tweets if it exceeds character limits.',
                  default: false,
                },
                schedule_date: {
                  type: 'string',
                  description: 'ISO date string for scheduling the tweet (e.g., "2024-12-25T10:00:00Z").',
                },
                auto_retweet_enabled: {
                  type: 'boolean',
                  description: 'Enable automatic retweet.',
                  default: false,
                },
                auto_plug_enabled: {
                  type: 'boolean',
                  description: 'Enable automatic plug.',
                  default: false,
                },
              },
              required: ['content'],
            },
          },
          {
            name: 'get_scheduled_drafts',
            description: 'Get recently scheduled drafts from Typefully.',
            inputSchema: {
              type: 'object',
              properties: {},
            },
          },
          {
            name: 'get_published_drafts',
            description: 'Get recently published drafts from Typefully.',
            inputSchema: {
              type: 'object',
              properties: {},
            },
          },
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'create_draft': {
            if (!args) {
              throw new McpError(ErrorCode.InvalidParams, 'Arguments are required');
            }
            
            const draftRequest: CreateDraftRequest = {
              content: args.content as string,
              threadify: args.threadify as boolean | undefined,
              'schedule-date': args.schedule_date as string | undefined,
              auto_retweet_enabled: args.auto_retweet_enabled as boolean | undefined,
              auto_plug_enabled: args.auto_plug_enabled as boolean | undefined,
            };

            const draft = await this.client.createDraft(draftRequest);
            
            return {
              content: [
                {
                  type: 'text',
                  text: `Draft created successfully!\n\nID: ${draft.id}\nContent: ${draft.content}\nScheduled: ${draft.scheduled_date || 'Not scheduled'}\nShare URL: ${draft.share_url || 'Not available'}`,
                },
              ],
            };
          }

          case 'get_scheduled_drafts': {
            const drafts = await this.client.getScheduledDrafts();
            
            return {
              content: [
                {
                  type: 'text',
                  text: `Found ${drafts.length} scheduled drafts:\n\n${drafts
                    .map((draft) => `ID: ${draft.id}\nContent: ${draft.content.substring(0, 100)}...\nScheduled: ${draft.scheduled_date}\n`)
                    .join('\n')}`,
                },
              ],
            };
          }

          case 'get_published_drafts': {
            const drafts = await this.client.getPublishedDrafts();
            
            return {
              content: [
                {
                  type: 'text',
                  text: `Found ${drafts.length} published drafts:\n\n${drafts
                    .map((draft) => `ID: ${draft.id}\nContent: ${draft.content.substring(0, 100)}...\nCreated: ${draft.created_at}\n`)
                    .join('\n')}`,
                },
              ],
            };
          }

          default:
            throw new McpError(
              ErrorCode.MethodNotFound,
              `Unknown tool: ${name}`
            );
        }
      } catch (error) {
        if (error instanceof McpError) {
          throw error;
        }
        
        throw new McpError(
          ErrorCode.InternalError,
          `Tool execution failed: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
  }
}