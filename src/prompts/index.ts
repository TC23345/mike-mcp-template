import { examplePrompt } from "./example-prompt";
import { optimizeContent } from "./optimize-content";

// Export individual prompts for direct imports
export { examplePrompt, optimizeContent };

// Export all prompt definitions as an array for registration
export const promptDefinitions = [
  examplePrompt,
  optimizeContent,
  // {{ADD_MORE_PROMPTS}}: Add more prompts here as you create them
] as const;
