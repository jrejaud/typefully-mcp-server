#!/usr/bin/env node

import { TypefullyMCPServer } from './server.js';

function main() {
  const apiKey = process.env.TYPEFULLY_API_KEY;
  
  if (!apiKey) {
    console.error('Error: TYPEFULLY_API_KEY environment variable is required');
    process.exit(1);
  }

  const server = new TypefullyMCPServer(apiKey);
  
  process.on('SIGINT', () => {
    console.log('\nShutting down Typefully MCP server...');
    process.exit(0);
  });

  server.run().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}

main();