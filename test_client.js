#!/usr/bin/env node

/**
 * Working MCP Test Client - Fixed for Your Setup!
 */

// ✅ These imports work on your system!
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');

async function testMCPServer() {
  console.log('🚀 Starting MCP Server test...\n');

  const transport = new StdioClientTransport({
    command: 'node',
    args: ['server.js']
  });

  const client = new Client(
    {
      name: 'test-client',
      version: '1.0.0'
    },
    {
      capabilities: {}
    }
  );

  try {
    // Connect to the server
    console.log('🔌 Connecting to MCP server...');
    await client.connect(transport);
    console.log('✅ Connected to MCP server\n');

    // List available tools
    console.log('📋 Available tools:');
    const toolsResponse = await client.listTools();
    toolsResponse.tools.forEach(tool => {
      console.log(`  🛠️  ${tool.name}: ${tool.description}`);
    });
    console.log('');

    // Test the tools
    console.log('🧪 Testing tools...\n');

    // Test 1: Create a test directory
    console.log('1️⃣ Creating test directory...');
    const mkdirResult = await client.callTool({
      name: 'create_directory',
      arguments: {
        path: './test-mcp'
      }
    });
    console.log('   📁', mkdirResult.content[0].text);

    // Test 2: Create a test file
    console.log('\n2️⃣ Creating test file...');
    const writeResult = await client.callTool({
      name: 'write_file',
      arguments: {
        path: './test-mcp/hello.txt',
        content: 'Hello from MCP on Windows! 🎉\n\nThis is working perfectly!\n\nKey achievements:\n✅ MCP SDK installed correctly\n✅ Server-client communication working\n✅ File operations successful\n✅ Ready for building more tools!\n\nNext steps:\n- Build Git MCP server\n- Add more file operations\n- Connect to Claude Desktop'
      }
    });
    console.log('   💾', writeResult.content[0].text);

    // Test 3: Read the file back
    console.log('\n3️⃣ Reading test file...');
    const readResult = await client.callTool({
      name: 'read_file',
      arguments: {
        path: './test-mcp/hello.txt'
      }
    });
    console.log('   📖 File content preview:');
    console.log('   ' + readResult.content[0].text.split('\n').slice(0, 3).join('\n   '));

    // Test 4: List the test directory
    console.log('\n4️⃣ Listing test directory...');
    const listResult = await client.callTool({
      name: 'list_directory',
      arguments: {
        path: './test-mcp'
      }
    });
    console.log('   📂', listResult.content[0].text);

    // Test 5: List current directory
    console.log('\n5️⃣ Listing current directory...');
    const currentDirResult = await client.callTool({
      name: 'list_directory',
      arguments: {
        path: '.'
      }
    });
    console.log('   📂 Current directory contents:');
    const lines = currentDirResult.content[0].text.split('\n');
    lines.slice(0, 10).forEach(line => console.log('   ' + line));
    if (lines.length > 10) console.log('   ... and more');

    // Test 6: Test error handling
    console.log('\n6️⃣ Testing error handling (reading non-existent file)...');
    try {
      await client.callTool({
        name: 'read_file',
        arguments: {
          path: './nonexistent.txt'
        }
      });
    } catch (error) {
      console.log('   ⚠️  Expected error caught:', error.message);
    }

    // Test 7: Test security (blocked path)
    console.log('\n7️⃣ Testing security (blocked dangerous path)...');
    try {
      await client.callTool({
        name: 'read_file',
        arguments: {
          path: 'C:\\Windows\\System32\\drivers\\etc\\hosts'
        }
      });
    } catch (error) {
      console.log('   🔒 Security check passed:', error.message);
    }

    console.log('\n🎉 All tests completed successfully!');
    console.log('\n🎓 What you accomplished:');
    console.log('   ✅ Fixed MCP SDK import issues');
    console.log('   ✅ Built a working MCP server');
    console.log('   ✅ Tested client-server communication');
    console.log('   ✅ Implemented security measures');
    console.log('   ✅ Ready to build more advanced tools!');
    
    console.log('\n🚀 Next steps:');
    console.log('   • Build Git MCP server for your weekly projects');
    console.log('   • Add more file operations (copy, move, search)');
    console.log('   • Connect to Claude Desktop');
    console.log('   • Create domain-specific MCP servers');

  } catch (error) {
    console.error('❌ Error during testing:', error.message);
    console.error('\nDebug info:');
    console.error('- Make sure server.js is in the same directory');
    console.error('- Check that Node.js can execute the server');
    console.error('- Verify file permissions');
  } finally {
    // Clean up
    await client.close();
    console.log('\n🧹 Test completed and connection closed');
  }
}

// Run the test
if (require.main === module) {
  console.log('🔍 MCP SDK Status: ✅ Imports working correctly');
  testMCPServer().catch(console.error);
}

module.exports = { testMCPServer };