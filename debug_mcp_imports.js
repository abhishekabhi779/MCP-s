// debug-imports.js - Test what MCP SDK exports
console.log('🔍 Testing MCP SDK imports...\n');

// Test 1: Check main package
try {
  const sdk = require('@modelcontextprotocol/sdk');
  console.log('✅ Main SDK package loaded');
  console.log('Available exports:', Object.keys(sdk));
} catch (error) {
  console.log('❌ Main SDK failed:', error.message);
}

// Test 2: Check server exports
try {
  const server = require('@modelcontextprotocol/sdk/server');
  console.log('✅ Server package loaded');
  console.log('Server exports:', Object.keys(server));
} catch (error) {
  console.log('❌ Server package failed:', error.message);
}

// Test 3: Check client exports
try {
  const client = require('@modelcontextprotocol/sdk/client');
  console.log('✅ Client package loaded');
  console.log('Client exports:', Object.keys(client));
} catch (error) {
  console.log('❌ Client package failed:', error.message);
}

// Test 4: Check specific imports
try {
  const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
  console.log('✅ Server class import works');
} catch (error) {
  console.log('❌ Server class import failed:', error.message);
}

try {
  const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
  console.log('✅ Client class import works');
} catch (error) {
  console.log('❌ Client class import failed:', error.message);
}

try {
  const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
  console.log('✅ StdioServerTransport import works');
} catch (error) {
  console.log('❌ StdioServerTransport import failed:', error.message);
}

try {
  const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
  console.log('✅ StdioClientTransport import works');
} catch (error) {
  console.log('❌ StdioClientTransport import failed:', error.message);
}

console.log('\n🔍 SDK Directory structure:');
const fs = require('fs');
const path = require('path');

try {
  const sdkPath = path.dirname(require.resolve('@modelcontextprotocol/sdk/package.json'));
  console.log('SDK Path:', sdkPath);
  
  function listDir(dirPath, prefix = '') {
    try {
      const items = fs.readdirSync(dirPath);
      items.forEach(item => {
        const fullPath = path.join(dirPath, item);
        const stats = fs.statSync(fullPath);
        if (stats.isDirectory()) {
          console.log(prefix + '📁 ' + item + '/');
          if (prefix.length < 6) { // Limit depth
            listDir(fullPath, prefix + '  ');
          }
        } else {
          console.log(prefix + '📄 ' + item);
        }
      });
    } catch (err) {
      console.log(prefix + '❌ Error reading directory:', err.message);
    }
  }
  
  listDir(sdkPath);
} catch (error) {
  console.log('❌ Could not explore SDK structure:', error.message);
}
