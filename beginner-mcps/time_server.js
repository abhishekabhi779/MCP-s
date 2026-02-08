#!/usr/bin/env node

/**
 * Beginner-friendly MCP: Time Tools (stdio)
 */

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError
} = require('@modelcontextprotocol/sdk/types.js');

console.error('⏰ Starting Time MCP Server...');

const server = new Server(
  {
    name: 'time-mcp',
    version: '1.0.0'
  },
  {
    capabilities: {
      tools: {}
    }
  }
);

const TOOLS = [
  {
    name: 'get_current_time',
    description: 'Get the current local time and ISO timestamp',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'format_date',
    description: 'Format a date string into a human-readable form',
    inputSchema: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'Date string (ISO recommended)' }
      },
      required: ['date']
    }
  },
  {
    name: 'add_days',
    description: 'Add a number of days to a date string',
    inputSchema: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'Date string (ISO recommended)' },
        days: { type: 'number', description: 'Number of days to add (can be negative)' }
      },
      required: ['date', 'days']
    }
  }
];

server.setRequestHandler(ListToolsRequestSchema, async () => {
  console.error('📋 Client requested tool list (time).');
  return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  console.error(`⚡ Time tool requested: ${name}`, args);

  try {
    switch (name) {
      case 'get_current_time': {
        const now = new Date();
        return {
          content: [
            {
              type: 'text',
              text: `✅ Local time: ${now.toLocaleString()}\n✅ ISO time: ${now.toISOString()}`
            }
          ]
        };
      }
      case 'format_date': {
        if (typeof args.date !== 'string') {
          throw new McpError(ErrorCode.InvalidParams, 'Date must be a string.');
        }
        const parsed = new Date(args.date);
        if (Number.isNaN(parsed.getTime())) {
          throw new McpError(ErrorCode.InvalidParams, 'Invalid date string.');
        }
        return {
          content: [{ type: 'text', text: `✅ ${parsed.toLocaleString()}` }]
        };
      }
      case 'add_days': {
        const { date, days } = args;
        if (typeof date !== 'string' || typeof days !== 'number') {
          throw new McpError(ErrorCode.InvalidParams, 'Date must be a string and days must be a number.');
        }
        const parsed = new Date(date);
        if (Number.isNaN(parsed.getTime())) {
          throw new McpError(ErrorCode.InvalidParams, 'Invalid date string.');
        }
        const result = new Date(parsed);
        result.setDate(result.getDate() + days);
        return {
          content: [{ type: 'text', text: `✅ ${days} days from ${parsed.toDateString()} is ${result.toDateString()}` }]
        };
      }
      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
    }
  } catch (error) {
    console.error('❌ Time MCP error:', error.message);
    if (error instanceof McpError) throw error;
    throw new McpError(ErrorCode.InternalError, `Unexpected error: ${error.message}`);
  }
});

async function main() {
  try {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('✅ Time MCP Server is running.');
    console.error('🛠️  Available tools:', TOOLS.map(t => t.name).join(', '));
  } catch (error) {
    console.error('❌ Failed to start Time MCP Server:', error);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  console.error('🛑 Shutting down Time MCP Server...');
  await server.close();
  process.exit(0);
});

main().catch(console.error);
