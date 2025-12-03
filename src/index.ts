import "dotenv/config";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { toolDefinitions } from "./tools";
import { promptDefinitions } from "./prompts";

// Create an MCP server with proper capabilities
const server = new McpServer({
  name: "mikes-mcp-template",
  version: "1.0.0"
});

// Resource definitions
// The current-date resource is implemented and ready to use
const RESOURCES = [
  {
    uri: "time://current",
    name: "current-date",
    description: "Get the current date and time as structured JSON data",
    mimeType: "application/json"
  }
  // {{ADD_MORE_RESOURCES}}: Add more resources here as needed
];

// Register all tools with the MCP server
toolDefinitions.forEach(tool => {
  // Extract the shape from the ZodObject
  const shape = (tool.inputSchema as any).shape || {};

  server.tool(
    tool.name,
    tool.description,
    shape,
    async (args: any) => tool.run(args)
  );
});

// Register all prompts with the MCP server
promptDefinitions.forEach(prompt => {
  // Extract the shape from the ZodObject for prompts
  const shape = (prompt.varsSchema as any).shape || {};

  server.prompt(
    prompt.name,
    prompt.description,
    shape,
    async (args: any) => prompt.render(args) as any
  );
});

// Register resources with the MCP server
RESOURCES.forEach(resource => {
  server.resource(
    resource.name,
    resource.uri,
    { mimeType: resource.mimeType, description: resource.description },
    async () => {
      const now = new Date();

      // Parse query parameters from URI if present
      let format = "short";
      if (resource.uri.includes("?")) {
        const queryString = resource.uri.split("?")[1];
        const params = new URLSearchParams(queryString);
        format = params.get("format") || "short";
      }

      let formattedDateTime;
      if (format === "short") {
        formattedDateTime = now.toLocaleString();
      } else {
        formattedDateTime = now.toLocaleString(undefined, {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "numeric",
          minute: "numeric",
          second: "numeric",
          timeZoneName: "short"
        });
      }

      // Return structured JSON response
      const timeData = {
        timestamp: now.toISOString(),
        unix: Math.floor(now.getTime() / 1000),
        formatted: formattedDateTime
      };

      return {
        contents: [{
          uri: resource.uri,
          mimeType: resource.mimeType,
          text: JSON.stringify(timeData, null, 2)
        }]
      };
    }
  );
});

// Start receiving messages on stdin and sending messages on stdout
const transport = new StdioServerTransport();
server.connect(transport).catch(err => {
  // Log to stderr instead of stdout
  console.error("Error connecting server:", err);
});