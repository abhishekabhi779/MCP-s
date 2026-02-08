#!/usr/bin/env node

/**
 * Beginner-friendly MCP: Math Tools (stdio)
 */

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError
} = require('@modelcontextprotocol/sdk/types.js');

console.error('🧮 Starting Math MCP Server...');

const server = new Server(
  {
    name: 'math-mcp',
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
    name: 'add',
    description: 'Add two numbers',
    inputSchema: {
      type: 'object',
      properties: {
        a: { type: 'number', description: 'First number' },
        b: { type: 'number', description: 'Second number' }
      },
      required: ['a', 'b']
    }
  },
  {
    name: 'subtract',
    description: 'Subtract the second number from the first',
    inputSchema: {
      type: 'object',
      properties: {
        a: { type: 'number', description: 'First number' },
        b: { type: 'number', description: 'Second number' }
      },
      required: ['a', 'b']
    }
  },
  {
    name: 'multiply',
    description: 'Multiply two numbers',
    inputSchema: {
      type: 'object',
      properties: {
        a: { type: 'number', description: 'First number' },
        b: { type: 'number', description: 'Second number' }
      },
      required: ['a', 'b']
    }
  },
  {
    name: 'divide',
    description: 'Divide the first number by the second',
    inputSchema: {
      type: 'object',
      properties: {
        a: { type: 'number', description: 'Numerator' },
        b: { type: 'number', description: 'Denominator (cannot be 0)' }
      },
      required: ['a', 'b']
    }
  }
];

server.setRequestHandler(ListToolsRequestSchema, async () => {
  console.error('📋 Client requested tool list (math).');
  return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  console.error(`⚡ Math tool requested: ${name}`, args);

  try {
    const { a, b } = args;

    if (typeof a !== 'number' || typeof b !== 'number') {
      throw new McpError(ErrorCode.InvalidParams, 'Both a and b must be numbers.');
    }

    switch (name) {
      case 'add':
        return { content: [{ type: 'text', text: `✅ ${a} + ${b} = ${a + b}` }] };
      case 'subtract':
        return { content: [{ type: 'text', text: `✅ ${a} - ${b} = ${a - b}` }] };
      case 'multiply':
        return { content: [{ type: 'text', text: `✅ ${a} * ${b} = ${a * b}` }] };
      case 'divide':
        if (b === 0) {
          throw new McpError(ErrorCode.InvalidParams, 'Cannot divide by 0.');
        }
        return { content: [{ type: 'text', text: `✅ ${a} / ${b} = ${a / b}` }] };
      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
    }
  } catch (error) {
    console.error('❌ Math MCP error:', error.message);
    if (error instanceof McpError) throw error;
    throw new McpError(ErrorCode.InternalError, `Unexpected error: ${error.message}`);
  }
});

async function main() {
  try {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('✅ Math MCP Server is running.');
    console.error('🛠️  Available tools:', TOOLS.map(t => t.name).join(', '));
  } catch (error) {
    console.error('❌ Failed to start Math MCP Server:', error);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  console.error('🛑 Shutting down Math MCP Server...');
  await server.close();
  process.exit(0);
});

main().catch(console.error);
