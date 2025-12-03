import { z } from "zod";
import { createPrompt } from "../schemas/prompts";

// Define the variables schema using Zod
const VarsSchema = z.object({
  surfer_id: z
    .string()
    .min(1, "Surfer Content Editor ID is required")
    .describe("The Surfer SEO Content Editor ID to fetch guidelines and terms from"),
});

// Export inferred type for handler signatures
export type SeoGuidelinesPromptVars = z.infer<typeof VarsSchema>;

export const examplePrompt = createPrompt({
  name: "seo_guidelines",
  description:
    "Fetch structural guidelines and NLP terms from a Surfer Content Editor and present them in an artifact.",
  varsSchema: VarsSchema,
  handler: async ({ surfer_id }) => {
    const text = `# SEO Content Guidelines Task

**Surfer Content Editor ID:** ${surfer_id}

## Instructions

1. **Fetch the structural guidelines:**
   - Use the \`get-structural-guidelines\` tool with ID: ${surfer_id}
   - This returns word count, heading count, paragraph count, and image count ranges

2. **Fetch the NLP terms:**
   - Use the \`get-terms\` tool with ID: ${surfer_id}
   - Get heading terms: \`filter_heading: true\`
   - Get content/body terms: \`filter_heading: false\`

3. **Present the results in an artifact:**
   - Create a well-formatted markdown artifact
   - Include the structural guidelines as a table
   - List the heading terms (for H2/H3 headings)
   - List the content terms (for body paragraphs)

## Artifact Format

Create an artifact with this structure:

\`\`\`
# SEO Content Brief

## Structural Guidelines
[Table with word count, headings, paragraphs, images ranges]

## Heading Terms
[Numbered list of heading terms]

## Content Terms
[Numbered list of body terms]
\`\`\`

---

After completing the artifact, analyze the NLP terms to note any proper nouns that should be capitalized, any duplicate or overlapping terms, etc.

**Request approval from the user to proceed.**`;

    return {
      messages: [
        {
          role: "user",
          content: { type: "text", text },
        },
      ],
      description: `Fetch SEO guidelines for Surfer ID: ${surfer_id}`,
    };
  },
});
