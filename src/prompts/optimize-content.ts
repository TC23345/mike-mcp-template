import { z } from "zod";
import { createPrompt } from "../schemas/prompts";

// Define the variables schema using Zod
const VarsSchema = z.object({
  surfer_id: z
    .string()
    .min(1, "Surfer Content Editor ID is required")
    .describe("The Surfer SEO Content Editor ID to optimize"),
});

// Export inferred type for handler signatures
export type OptimizeContentVars = z.infer<typeof VarsSchema>;

export const optimizeContent = createPrompt({
  name: "optimize_content",
  description:
    "Pull content, structural guidelines, and NLP terms from Surfer, optimize the content, and push the update back to the editor.",
  varsSchema: VarsSchema,
  handler: async ({ surfer_id }) => {
    const text = `# SEO Content Optimization Task

**Surfer Content Editor ID:** ${surfer_id}

## Step 1: Gather Data

Execute these tools to collect all necessary information:

1. **Get current content:**
   \`get-content\` with id: ${surfer_id}

2. **Get structural guidelines:**
   \`get-structural-guidelines\` with id: ${surfer_id}

3. **Get heading terms:**
   \`get-terms\` with id: ${surfer_id}, filter_heading: true

4. **Get content/body terms:**
   \`get-terms\` with id: ${surfer_id}, filter_heading: false

## Step 2: Analyze & Optimize

After gathering the data, analyze the current content against the guidelines:

1. **Check structure:**
   - Does word count fall within the recommended range?
   - Are there enough headings, paragraphs, and images?

2. **Check NLP term usage:**
   - Which heading terms are missing from H2/H3 headings?
   - Which content terms are missing from body paragraphs?

3. **Optimize the content:**
   - Naturally integrate missing NLP terms
   - Adjust structure to meet guidelines
   - Maintain readability and flow
   - Keep the original HTML formatting

## Step 3: Push Updated Content

Once optimization is complete:

1. Use \`update-content\` with:
   - id: ${surfer_id}
   - content: [Your optimized HTML content]

2. Provide a summary of changes made:
   - Terms added
   - Structural adjustments
   - Link to the updated editor

## Important Notes

- Preserve the original HTML structure and formatting
- Integrate terms naturally - don't keyword stuff
- Maintain the article's tone and readability
- Focus on the highest-priority missing terms first

Execute Step 1 now to begin the optimization process.`;

    return {
      messages: [
        {
          role: "user",
          content: { type: "text", text },
        },
      ],
      description: `Optimize content for Surfer ID: ${surfer_id}`,
    };
  },
});
