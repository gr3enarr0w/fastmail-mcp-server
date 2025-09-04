#!/bin/bash
# Simple FastMail MCP Server Docker Bridge
# Runs the container directly for each Claude Code session

set -e

# Configuration
IMAGE_NAME="fastmail-mcp-server:latest"
ENV_FILE="/Users/ceverson/Development/email_organization/core/.env"

# Run container with stdio transport
exec docker run -i --rm \
    --memory=256m \
    --cpus=0.5 \
    --read-only \
    --tmpfs /tmp \
    --tmpfs /var/tmp \
    --security-opt no-new-privileges:true \
    --env-file "$ENV_FILE" \
    "$IMAGE_NAME"