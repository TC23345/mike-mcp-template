import { exampleTool } from "./example-tool";
import { getTerms } from "./get-terms";
import { getStructuralGuidelines } from "./get-structural-guidelines";
import { getContent } from "./get-content";
import { updateContent } from "./update-content";

// Export individual tools for direct imports
export { exampleTool, getTerms, getStructuralGuidelines, getContent, updateContent };

// Export all tool definitions as an array for registration
export const toolDefinitions = [
  exampleTool,
  getTerms,
  getStructuralGuidelines,
  getContent,
  updateContent,
  // {{ADD_MORE_TOOLS}}: Add more tools here as you create them
] as const;
