import { z } from "zod";
import { createTool } from "../schemas/tooling";
import { makeAPIRequest, SurferApiError } from "../surfer-client";

// Define the input schema using Zod
const InputSchema = z.object({
  id: z.number().describe("The ID of the content editor query to update"),
  content: z.string().describe("HTML content to push to the Content Editor"),
});

// Export inferred type for handler signatures
export type UpdateContentInput = z.infer<typeof InputSchema>;

export const updateContent = createTool({
  name: "update-content",
  description:
    "Push updated HTML content to a Surfer SEO Content Editor. Use this after optimizing content with NLP terms.",
  inputSchema: InputSchema,
  async handler({ id, content }) {
    try {
      await makeAPIRequest(`/content_editors/${id}`, "PATCH", { content });

      const editorUrl = `https://app.surferseo.com/content-editor/${id}`;

      return {
        content: [
          {
            type: "text",
            text: `# Content Updated Successfully!\n\n**Content Editor URL:** ${editorUrl}\n\nThe HTML content has been pushed to the Surfer SEO Content Editor. You can view and further edit it at the URL above.`,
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
        content: [{ type: "text", text: `Error updating content: ${errorMessage}` }],
        isError: true,
      };
    }
  },
});
