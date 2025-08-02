#!/usr/bin/env node

/**
 * Network-Ready MCP Server
 * Listens for WebSocket connections on a port.
 */

// Make sure you have installed the necessary package: npm install ws
const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
// IMPORTANT: Use the WebSocket transport
const { WebSocketServerTransport } = require('@modelcontextprotocol/sdk/server/ws.js'); 
const { 
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError
} = require('@modelcontextprotocol/sdk/types.js');

const fs = require('fs').promises;
const path =require('path');

const PORT = 3000; // We will use this port

console.error('🚀 Starting MCP Server...');

// Server setup is the same
const server = new Server(
  {
    name: 'filesystem-server',
    version: '1.0.0'
  },
  {
    capabilities: {
      tools: {}
    }
  }
);

// --- Your Tools (No changes needed here) ---
const TOOLS = [
  {
    name: 'read_file',
    description: 'Read the contents of a file',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Path to the file to read'
        }
      },
      required: ['path']
    }
  },
  {
    name: 'write_file',
    description: 'Write content to a file',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Path to the file to write'
        },
        content: {
          type: 'string',
          description: 'Content to write to the file'
        }
      },
      required: ['path', 'content']
    }
  },
  {
    name: 'list_directory',
    description: 'List contents of a directory',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Path to the directory to list'
        }
      },
      required: ['path']
    }
  },
  {
    name: 'create_directory',
    description: 'Create a new directory',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Path to the directory to create'
        }
      },
      required: ['path']
    }
  }
];

// --- Your Handlers (No changes needed here) ---
server.setRequestHandler(ListToolsRequestSchema, async () => {
  console.error('📋 Client requested tool list');
  return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  console.error(`⚡ Executing tool: ${name} with args:`, args);

  try {
    // IMPORTANT: Use path.resolve to prevent directory traversal attacks
    const CWD = process.cwd();
    const securePath = (p) => {
        const resolved = path.resolve(CWD, p);
        if (!resolved.startsWith(CWD)) {
            throw new McpError(ErrorCode.InvalidParams, 'Path not allowed for security reasons');
        }
        return resolved;
    }

    switch (name) {
      case 'read_file': {
        const filePath = securePath(args.path);
        const content = await fs.readFile(filePath, 'utf-8');
        return { content: [{ type: 'text', text: `📄 File: ${args.path}\n\n${content}` }] };
      }
      case 'write_file': {
        const filePath = securePath(args.path);
        await fs.writeFile(filePath, args.content, 'utf-8');
        return { content: [{ type: 'text', text: `✅ Successfully wrote ${args.content.length} characters to ${args.path}` }] };
      }
      case 'list_directory': {
        const dirPath = securePath(args.path);
        const entries = await fs.readdir(dirPath, { withFileTypes: true });
        const fileList = entries.map(e => `${e.isDirectory() ? '📁' : '📄'} ${e.name}`).join('\n');
        return { content: [{ type: 'text', text: `📁 Contents of ${args.path}\n\n${fileList || '(empty directory)'}` }] };
      }
      case 'create_directory': {
        const dirPath = securePath(args.path);
        await fs.mkdir(dirPath, { recursive: true });
        return { content: [{ type: 'text', text: `✅ Successfully created directory: ${args.path}` }] };
      }
      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
    }
  } catch (error) {
    console.error(`❌ Error executing ${name}:`, error.message);
    if (error instanceof McpError) throw error;
    if (error.code === 'ENOENT') throw new McpError(ErrorCode.InvalidParams, `File or directory not found: ${args.path}`);
    if (error.code === 'EACCES') throw new McpError(ErrorCode.InvalidParams, `Permission denied: ${args.path}`);
    if (error.code === 'EEXIST') throw new McpError(ErrorCode.InvalidParams, `File or directory already exists: ${args.path}`);
    throw new McpError(ErrorCode.InternalError, `Unexpected error: ${error.message}`);
  }
});


// --- Start Server (This part is new) ---
async function main() {
  try {
    // Use WebSocketServerTransport with the specified port
    const transport = new WebSocketServerTransport({ port: PORT });
    await server.connect(transport);
    
    console.error(`✅ MCP Server is running on WebSocket port: ${PORT}`);
    console.error('🛠️  Available tools:', TOOLS.map(t => t.name).join(', '));
    console.error('🔒 Ready for a client to connect...');
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  console.error('🛑 Shutting down server...');
  await server.close();
  process.exit(0);
});

main().catch(console.error);