import { z } from "zod";
import { createTool } from "../schemas/tooling";
import { makeAPIRequest, SurferApiError } from "../surfer-client";

// Define the input schema using Zod
const InputSchema = z.object({
  id: z.number().describe("The ID of the content editor query"),
});

// Export inferred type for handler signatures
export type GetContentInput = z.infer<typeof InputSchema>;

export const getContent = createTool({
  name: "get-content",
  description:
    "Get the HTML content from a Surfer SEO Content Editor. Returns the current article content being edited.",
  inputSchema: InputSchema,
  async handler({ id }) {
    try {
      const result = await makeAPIRequest(`/content_editors/${id}/content`);

      const content = result.content || "No content available - query may still be processing";

      return {
        content: [
          {
            type: "text",
            text: `# Content Editor: ${id}\n\n${content}`,
          },
        ],
      };
    } catch (error) {
      if (error instanceof SurferApiError) {
        return {
          content: [{ type: "text", text: `Surfer API Error: ${error.message}` }],
          isError: true,
        };
      }
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      return {
        content: [{ type: "text", text: `Error retrieving content: ${errorMessage}` }],
        isError: true,
      };
    }
  },
});
