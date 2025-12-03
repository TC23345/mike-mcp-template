import { z } from "zod";
import { createTool } from "../schemas/tooling";
import { makeAPIRequest, SurferApiError } from "../surfer-client";

// Define the input schema using Zod
const InputSchema = z.object({
  id: z.number().describe("The ID of the content editor query"),
});

// Export inferred type for handler signatures
export type GetStructuralGuidelinesInput = z.infer<typeof InputSchema>;

export const getStructuralGuidelines = createTool({
  name: "get-structural-guidelines",
  description:
    "Get structural guidelines from a Surfer SEO Content Editor including recommended word count, heading count, paragraph count, and image count ranges.",
  inputSchema: InputSchema,
  async handler({ id }) {
    try {
      const result = await makeAPIRequest(`/content_editors/${id}/structural_guidelines`);

      let markdown = `# Structural Guidelines\n\n`;
      markdown += `**Content Editor ID:** ${id}\n\n`;
      markdown += `| Metric | Min | Max |\n`;
      markdown += `|--------|-----|-----|\n`;
      markdown += `| Word Count | ${result.word_count.min} | ${result.word_count.max} |\n`;
      markdown += `| Character Count | ${result.char_count.min} | ${result.char_count.max} |\n`;
      markdown += `| Headings | ${result.heading_count.min} | ${result.heading_count.max} |\n`;
      markdown += `| Paragraphs | ${result.paragraph_count.min} | ${result.paragraph_count.max} |\n`;
      markdown += `| Images | ${result.img_count.min} | ${result.img_count.max} |\n`;

      return {
        content: [{ type: "text", text: markdown }],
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
        content: [
          { type: "text", text: `Error retrieving structural guidelines: ${errorMessage}` },
        ],
        isError: true,
      };
    }
  },
});
