import { z, ZodError, ZodTypeAny } from "zod";

export type McpMessage = {
  role: "user" | "assistant";
  content: { type: "text"; text: string };
};

export interface PromptResult {
  messages: McpMessage[];
  description?: string;
}

export type PromptHandler<Input> = (args: Input) => Promise<PromptResult> | PromptResult;

export interface PromptDefinition<In extends ZodTypeAny> {
  name: string;
  description: string;
  varsSchema: In;
  render: (rawArgs: unknown) => Promise<PromptResult>;
}

function formatZodError(error: ZodError): string {
  const issues = error.issues.map((issue) => {
    const path = issue.path.join(".") || "<root>";
    return `- ${path}: ${issue.message}`;
  });
  return issues.join("\n");
}

export function createPrompt<In extends ZodTypeAny>(opts: {
  name: string;
  description: string;
  varsSchema: In;
  handler: PromptHandler<z.infer<In>>;
}): PromptDefinition<In> {
  return {
    name: opts.name,
    description: opts.description,
    varsSchema: opts.varsSchema,
    async render(rawArgs: unknown) {
      const parsed = opts.varsSchema.safeParse(rawArgs ?? {});
      if (!parsed.success) {
        return {
          messages: [
            {
              role: "assistant",
              content: {
                type: "text",
                text: `Invalid prompt arguments for ${opts.name}:\n${formatZodError(parsed.error)}`,
              },
            },
          ],
          description: opts.description,
        };
      }
      return opts.handler(parsed.data);
    },
  };
}