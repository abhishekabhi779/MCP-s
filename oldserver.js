#!/usr/bin/env node

/**
 * Working MCP Server - Fixed for Your Setup!
 * File System Operations MCP Server
 */

// ✅ These imports work on your system!
const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { 
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError
} = require('@modelcontextprotocol/sdk/types.js');

const fs = require('fs').promises;
const path = require('path');

console.error('🚀 Starting MCP Server...');

// Create MCP Server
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

// Define Tools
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

// Handle tool listing
server.setRequestHandler(ListToolsRequestSchema, async () => {
  console.error('📋 Client requested tool list');
  return { tools: TOOLS };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  console.error(`⚡ Executing tool: ${name} with args:`, args);

  try {
    switch (name) {
      case 'read_file': {
        const filePath = args.path;
        
        // Security check
        if (filePath.includes('..') || filePath.includes('C:\\Windows') || filePath.includes('/etc/')) {
          throw new McpError(
            ErrorCode.InvalidParams,
            'Path not allowed for security reasons'
          );
        }

        const content = await fs.readFile(filePath, 'utf-8');
        return {
          content: [{
            type: 'text',
            text: `📄 File: ${filePath}\n\n${content}`
          }]
        };
      }

      case 'write_file': {
        const { path: filePath, content } = args;
        
        // Security check
        if (filePath.includes('..') || filePath.includes('C:\\Windows') || filePath.includes('/etc/')) {
          throw new McpError(
            ErrorCode.InvalidParams,
            'Path not allowed for security reasons'
          );
        }

        await fs.writeFile(filePath, content, 'utf-8');
        return {
          content: [{
            type: 'text',
            text: `✅ Successfully wrote ${content.length} characters to ${filePath}`
          }]
        };
      }

      case 'list_directory': {
        const dirPath = args.path;
        
        // Security check
        if (dirPath.includes('..') || dirPath.includes('C:\\Windows') || dirPath.includes('/etc/')) {
          throw new McpError(
            ErrorCode.InvalidParams,
            'Path not allowed for security reasons'
          );
        }

        const entries = await fs.readdir(dirPath, { withFileTypes: true });
        const fileList = entries.map(entry => {
          const type = entry.isDirectory() ? '📁' : '📄';
          return `${type} ${entry.name}`;
        }).join('\n');

        return {
          content: [{
            type: 'text',
            text: `📁 Contents of ${dirPath}:\n\n${fileList || '(empty directory)'}`
          }]
        };
      }

      case 'create_directory': {
        const dirPath = args.path;
        
        // Security check
        if (dirPath.includes('..') || dirPath.includes('C:\\Windows') || dirPath.includes('/etc/')) {
          throw new McpError(
            ErrorCode.InvalidParams,
            'Path not allowed for security reasons'
          );
        }

        await fs.mkdir(dirPath, { recursive: true });
        return {
          content: [{
            type: 'text',
            text: `✅ Successfully created directory: ${dirPath}`
          }]
        };
      }

      default:
        throw new McpError(
          ErrorCode.MethodNotFound,
          `Unknown tool: ${name}`
        );
    }
  } catch (error) {
    console.error(`❌ Error executing ${name}:`, error.message);
    
    if (error instanceof McpError) {
      throw error;
    }
    
    // Handle common file system errors
    if (error.code === 'ENOENT') {
      throw new McpError(
        ErrorCode.InvalidParams,
        `File or directory not found: ${args.path}`
      );
    }
    
    if (error.code === 'EACCES') {
      throw new McpError(
        ErrorCode.InvalidParams,
        `Permission denied: ${args.path}`
      );
    }

    if (error.code === 'EEXIST') {
      throw new McpError(
        ErrorCode.InvalidParams,
        `File or directory already exists: ${args.path}`
      );
    }

    throw new McpError(
      ErrorCode.InternalError,
      `Unexpected error: ${error.message}`
    );
  }
});

// Start server
async function main() {
  try {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    
    console.error('✅ MCP Server is running and ready!');
    console.error('🛠️  Available tools:', TOOLS.map(t => t.name).join(', '));
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.error('🛑 Shutting down server...');
  await server.close();
  process.exit(0);
});

main().catch(console.error);