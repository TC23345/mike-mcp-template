import { z } from "zod";
import { createTool } from "../schemas/tooling";

// Define the input schema using Zod
// Use z.object for all top-level schemas
// Prefer narrow types (e.g., z.string().url(), z.string().email())
const InputSchema = z.object({
  // {{TOOL_PARAM_NAME}}: Define your tool parameters here
  message: z
    .string()
    .min(1, "Message is required")
    .describe("The message to echo back"),
  uppercase: z
    .boolean()
    .default(false)
    .optional()
    .describe("Whether to convert the message to uppercase"),
});

// Export inferred type for handler signatures
export type ExampleToolInput = z.infer<typeof InputSchema>;

export const exampleTool = createTool({
  // {{TOOL_NAME}}: Replace with your tool name (kebab-case recommended)
  name: "example-tool",
  // {{TOOL_DESCRIPTION}}: Describe what your tool does
  description:
    "An example tool that echoes back the provided message. Replace this with your actual tool implementation.",
  inputSchema: InputSchema,
  async handler(args) {
    // {{TOOL_IMPLEMENTATION}}: Replace with your actual tool logic
    try {
      let result = args.message;

      if (args.uppercase) {
        result = result.toUpperCase();
      }

      // Return MCP-compliant response format
      return {
        content: [
          {
            type: "text",
            text: `# Example Tool Response\n\n**Input:** ${args.message}\n**Output:** ${result}`,
          },
        ],
      };
    } catch (error) {
      // Handle errors gracefully
      const message = error instanceof Error ? error.message : String(error);
      return {
        content: [{ type: "text", text: `Error: ${message}` }],
        isError: true,
      };
    }
  },
});
