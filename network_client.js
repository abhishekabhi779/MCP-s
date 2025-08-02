#!/usr/bin/env node

/**
 * Network MCP Client
 * Connects to a WebSocket server URL.
 */

const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { WebSocketClientTransport } = require('@modelcontextprotocol/sdk/client/ws.js');

async function runTest(serverUrl) {
  if (!serverUrl) {
    console.error('❌ Error: Please provide the server WebSocket URL as an argument.');
    console.error('Example: node network_client.js ws://localhost:3000');
    process.exit(1);
  }

  console.log(`🚀 Attempting to connect to MCP Server at: ${serverUrl}\n`);

  const transport = new WebSocketClientTransport({ uri: serverUrl });
  const client = new Client({ name: 'network-client', version: '1.0.0' }, { capabilities: {} });

  try {
    await client.connect(transport);
    console.log('✅ Connection successful!\n');

    console.log('📋 Listing available tools...');
    const { tools } = await client.listTools();
    tools.forEach(tool => console.log(`  🛠️  ${tool.name}: ${tool.description}`));
    console.log('');

    console.log('🧪 Running a simple test: Listing contents of the root directory "."...');
    const listResult = await client.callTool({
      name: 'list_directory',
      arguments: { path: '.' }
    });
    console.log(listResult.content[0].text);
    console.log('\n✅ Test complete!');

  } catch (error) {
    console.error('❌ Error during client execution:', error.message);
  } finally {
    await client.close();
    console.log('\n🧹 Connection closed.');
  }
}

// Get the server URL from the command line
const serverUrl = process.argv[2];
runTest(serverUrl).catch(console.error);
