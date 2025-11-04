#!/usr/bin/env node

/**
 * WordPress MCP Server Entry Point
 * 
 * This is a minimal MCP server that provides information about WordPress MCP integration.
 */

const readline = require('readline');

// Create readline interface for STDIO communication
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// MCP Server implementation
class WordPressMCPServer {
  constructor() {
    this.tools = [
      {
        name: "wordpress_info",
        description: "Get information about WordPress MCP integration",
        inputSchema: {
          type: "object",
          properties: {},
          required: []
        }
      }
    ];
  }

  async handleRequest(request) {
    const { method, params } = request;

    switch (method) {
      case 'initialize':
        return {
          protocolVersion: "2024-11-05",
          capabilities: {
            tools: {}
          },
          serverInfo: {
            name: "wordpress-mcp",
            version: "0.2.5"
          }
        };

      case 'tools/list':
        return { tools: this.tools };

      case 'tools/call':
        if (params.name === 'wordpress_info') {
          return {
            content: [
              {
                type: "text",
                text: "WordPress MCP Server\n\nThis package requires:\n1. WordPress site with WordPress MCP plugin installed\n2. JWT authentication configured\n3. Use @automattic/mcp-wordpress-remote for full functionality\n\nDocumentation: https://github.com/Automattic/wordpress-mcp"
              }
            ]
          };
        }
        throw new Error(`Unknown tool: ${params.name}`);

      default:
        throw new Error(`Unknown method: ${method}`);
    }
  }

  async start() {
    rl.on('line', async (line) => {
      let request = null;
      try {
        request = JSON.parse(line);
        const response = await this.handleRequest(request);
        console.log(JSON.stringify({
          jsonrpc: "2.0",
          id: request.id,
          result: response
        }));
      } catch (error) {
        console.log(JSON.stringify({
          jsonrpc: "2.0",
          id: request?.id || null,
          error: {
            code: -1,
            message: error.message
          }
        }));
      }
    });
  }
}

// Start the server
const server = new WordPressMCPServer();
server.start();