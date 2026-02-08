#!/usr/bin/env node

/**
 * Beginner-friendly MCP: Text Tools (stdio)
 */

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError
} = require('@modelcontextprotocol/sdk/types.js');

console.error('🔤 Starting Text MCP Server...');

const server = new Server(
  {
    name: 'text-mcp',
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
    name: 'to_uppercase',
    description: 'Convert text to UPPERCASE',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Text to convert' }
      },
      required: ['text']
    }
  },
  {
    name: 'to_lowercase',
    description: 'Convert text to lowercase',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Text to convert' }
      },
      required: ['text']
    }
  },
  {
    name: 'word_count',
    description: 'Count the number of words in text',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Text to analyze' }
      },
      required: ['text']
    }
  }
];

server.setRequestHandler(ListToolsRequestSchema, async () => {
  console.error('📋 Client requested tool list (text).');
  return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  console.error(`⚡ Text tool requested: ${name}`, args);

  try {
    const { text } = args;
    if (typeof text !== 'string') {
      throw new McpError(ErrorCode.InvalidParams, 'Text must be a string.');
    }

    switch (name) {
      case 'to_uppercase':
        return { content: [{ type: 'text', text: `✅ ${text.toUpperCase()}` }] };
      case 'to_lowercase':
        return { content: [{ type: 'text', text: `✅ ${text.toLowerCase()}` }] };
      case 'word_count': {
        const words = text.trim().length === 0 ? [] : text.trim().split(/\s+/);
        return { content: [{ type: 'text', text: `✅ Word count: ${words.length}` }] };
      }
      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
    }
  } catch (error) {
    console.error('❌ Text MCP error:', error.message);
    if (error instanceof McpError) throw error;
    throw new McpError(ErrorCode.InternalError, `Unexpected error: ${error.message}`);
  }
});

async function main() {
  try {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('✅ Text MCP Server is running.');
    console.error('🛠️  Available tools:', TOOLS.map(t => t.name).join(', '));
  } catch (error) {
    console.error('❌ Failed to start Text MCP Server:', error);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  console.error('🛑 Shutting down Text MCP Server...');
  await server.close();
  process.exit(0);
});

main().catch(console.error);
