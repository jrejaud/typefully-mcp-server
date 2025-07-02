#!/bin/bash

# Typefully MCP Server Runner
# This script ensures the correct node path is used for Claude Desktop

# Set the absolute path to node (update this if your node is in a different location)
NODE_PATH="/opt/homebrew/opt/nvm/versions/node/v22.16.0/bin/node"

# Alternative: Use system node if available
# NODE_PATH="/usr/local/bin/node"

# Check if node exists at the specified path
if [ ! -f "$NODE_PATH" ]; then
    echo "Error: Node.js not found at $NODE_PATH"
    echo "Please update the NODE_PATH in this script to point to your node installation"
    echo "You can find your node path by running: which node"
    exit 1
fi

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Run the MCP server
exec "$NODE_PATH" "$SCRIPT_DIR/dist/index.js" "$@"