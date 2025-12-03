import { z } from "zod";
import { createTool } from "../schemas/tooling";
import { makeAPIRequest, SurferApiError } from "../surfer-client";

// Define the input schema using Zod
const InputSchema = z.object({
  id: z.number().describe("The ID of the content editor query"),
  filter_nlp: z
    .boolean()
    .optional()
    .nullable()
    .default(null)
    .describe(
      "If true, return only NLP terms. If false, return only non-NLP terms. If null/undefined, return all terms"
    ),
  filter_heading: z
    .boolean()
    .optional()
    .nullable()
    .default(null)
    .describe(
      "If true, return only heading terms. If false, return only non-heading terms. If null/undefined, return all terms"
    ),
  limit: z
    .number()
    .optional()
    .default(40)
    .describe(
      "Maximum number of terms to return (default: 40). Set to 0 or -1 to return all terms. Only applies when getting content/body terms (filter_heading=false)"
    ),
});

// Export inferred type for handler signatures
export type GetTermsInput = z.infer<typeof InputSchema>;

/**
 * Build appropriate markdown output based on the filters applied
 */
function buildMarkdownOutput(
  terms: string[],
  filterNlp: boolean | null | undefined,
  filterHeading: boolean | null | undefined,
  limit: number
): string {
  // Determine the title based on filters
  let title = "Terms";
  if (filterNlp === true && filterHeading === true) {
    title = "NLP Heading Terms";
  } else if (filterNlp === true && filterHeading === false) {
    title = "NLP Content Terms";
  } else if (filterNlp === true) {
    title = "NLP Terms";
  } else if (filterHeading === true) {
    title = "Heading Terms";
  } else if (filterHeading === false) {
    title = "Content Terms (Non-Heading)";
  } else if (filterNlp === false) {
    title = "Non-NLP Terms";
  }

  let markdown = `# ${title}\n\n`;

  if (terms.length === 0) {
    markdown += `_No ${title.toLowerCase()} found._\n`;
    return markdown;
  }

  // Apply limit only to content terms (not heading terms)
  const isContentTerms = filterHeading === false;
  const shouldLimit = isContentTerms && limit > 0 && terms.length > limit;
  const displayTerms = shouldLimit ? terms.slice(0, limit) : terms;

  // Use bullet list format for all cases
  displayTerms.forEach((term: string) => {
    markdown += `- ${term}\n`;
  });

  // Add note about limited results for content terms
  if (shouldLimit) {
    markdown += `\n_Showing ${limit} of ${terms.length} ${title.toLowerCase()}. To see all terms, use limit=0 or limit=-1._\n`;
  } else if (isContentTerms && terms.length > 0) {
    // Show total count even when not limited
    markdown += `\n_Total: ${terms.length} terms._\n`;
  }

  return markdown;
}

export const getTerms = createTool({
  name: "get-terms",
  description:
    "Get NLP terms and keywords from a Surfer SEO Content Editor. Returns terms for SEO optimization with filtering options for NLP terms and heading terms.",
  inputSchema: InputSchema,
  async handler({ id, filter_nlp, filter_heading, limit = 40 }) {
    try {
      const result = await makeAPIRequest(`/content_editors/${id}/terms`);

      if (!result.terms || result.terms.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: `No terms available - query may still be processing.`,
            },
          ],
        };
      }

      // Apply filters client-side
      let filteredTerms = result.terms;

      // Apply NLP filter if specified
      if (filter_nlp !== null && filter_nlp !== undefined) {
        filteredTerms = filteredTerms.filter(
          (term: any) => term.is_nlp === filter_nlp
        );
      }

      // Apply heading filter if specified
      if (filter_heading !== null && filter_heading !== undefined) {
        filteredTerms = filteredTerms.filter(
          (term: any) => term.use_in_heading === filter_heading
        );
      }

      // Extract term strings
      const termStrings: string[] = filteredTerms.map((term: any) => term.term);

      // Build markdown output based on filter combination
      const markdown = buildMarkdownOutput(
        termStrings,
        filter_nlp,
        filter_heading,
        limit
      );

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
        content: [{ type: "text", text: `Error retrieving terms: ${errorMessage}` }],
        isError: true,
      };
    }
  },
});
