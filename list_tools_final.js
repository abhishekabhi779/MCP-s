const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');

async function main() {
  const transport = new StdioClientTransport({
    command: 'node',
    args: ['C:/Users/abhis/MCP/server.js']
  });
  const client = new Client({ transport });

  try {
    await client.connect();
    const result = await client.listTools();
    console.log('Tools:', JSON.stringify(result.tools, null, 2));
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.close();
  }
}

main();
