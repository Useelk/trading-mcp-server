import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { zodToJsonSchema } from 'zod-to-json-schema';
import pino from 'pino';

import { ExchangeAdapter } from './exchange.js';
import { createTools } from './tools.js';

const logger = pino(
  { level: process.env.LOG_LEVEL || 'info' },
  pino.destination(2)
);

export class TradingMCPServer {
  constructor(config = {}) {
    this.config = {
      exchange: config.exchange || 'mexc',
      apiKey: config.apiKey,
      secret: config.secret,
      mode: config.mode || 'demo',
      marketType: config.marketType || 'spot'
    };

    this.server = new Server(
      { name: 'trading-mcp-server', version: '1.0.0' },
      { capabilities: { tools: {} } }
    );

    this.exchange = null;
    this.tools = {};
  }

  async initialize() {
    logger.info({ exchange: this.config.exchange, mode: this.config.mode }, 'Initializing');

    if (!this.config.apiKey || !this.config.secret) {
      throw new Error('API key and secret are required');
    }

    this.exchange = new ExchangeAdapter(
      this.config.exchange,
      { apiKey: this.config.apiKey, secret: this.config.secret },
      this.config.marketType
    );

    this.tools = createTools(this.exchange, this.config.mode);

    this.setupHandlers();

    logger.info({ toolCount: Object.keys(this.tools).length }, 'Initialized');
  }

  setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: Object.entries(this.tools).map(([name, tool]) => {
          let inputSchema = { type: 'object', properties: {}, required: [] };

          try {
            if (tool.inputSchema?.parse) {
              const jsonSchema = zodToJsonSchema(tool.inputSchema, { target: 'openApi3' });
              inputSchema = {
                type: 'object',
                properties: jsonSchema.properties || {},
                required: jsonSchema.required || []
              };
            }
          } catch (e) {
            logger.warn({ tool: name }, 'Schema conversion failed');
          }

          return { name, description: tool.description, inputSchema };
        })
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      logger.info({ tool: name }, 'Executing tool');

      try {
        const tool = this.tools[name];
        if (!tool) {
          throw new Error(`Unknown tool: ${name}`);
        }

        const validated = tool.inputSchema.parse(args || {});
        const result = await tool.handler(validated);

        return {
          content: [{
            type: 'text',
            text: JSON.stringify(result, null, 2)
          }]
        };
      } catch (error) {
        logger.error({ err: error, tool: name }, 'Tool failed');

        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: { message: error.message }
            }, null, 2)
          }],
          isError: true
        };
      }
    });
  }

  async run() {
    await this.initialize();

    const transport = new StdioServerTransport();
    await this.server.connect(transport);

    logger.info('MCP server running');

    process.on('SIGINT', () => this.shutdown());
    process.on('SIGTERM', () => this.shutdown());
  }

  async shutdown() {
    logger.info('Shutting down');
    await this.exchange?.close();
    process.exit(0);
  }
}
