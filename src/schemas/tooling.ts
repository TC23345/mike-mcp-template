import { z, ZodError, ZodTypeAny } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";

// Basic MCP response types this server uses
export type McpTextContent = { type: "text"; text: string };
export type McpToolResponse = { content: McpTextContent[]; isError?: boolean };

export type ToolHandler<Input> = (args: Input) => Promise<McpToolResponse> | McpToolResponse;

export interface ToolDefinition<In extends ZodTypeAny> {
  name: string;
  description: string;
  inputSchema: In;
  outputSchema?: ZodTypeAny | null;
  // Validate and execute with runtime-safe parsing
  run: (rawArgs: unknown) => Promise<McpToolResponse>;
  // Shape surfaced to ListTools (JSON Schema)
  listDefinition: {
    name: string;
    description: string;
    inputSchema: any; // JSON Schema derived from Zod
  };
}

function formatZodError(error: ZodError): string {
  const issues = error.issues.map((issue) => {
    const path = issue.path.join(".") || "<root>";
    return `- ${path}: ${issue.message}`;
  });
  return issues.join("\n");
}

export function createTool<In extends ZodTypeAny>(opts: {
  name: string;
  description: string;
  inputSchema: In;
  handler: ToolHandler<z.infer<In>>;
  outputSchema?: ZodTypeAny | null;
}): ToolDefinition<In> {
  const inputJsonSchema: any = zodToJsonSchema(opts.inputSchema as any, {
    name: `${opts.name}_input`,
  });

  return {
    name: opts.name,
    description: opts.description,
    inputSchema: opts.inputSchema,
    outputSchema: opts.outputSchema,
    async run(rawArgs: unknown) {
      const parsed = opts.inputSchema.safeParse(rawArgs ?? {});
      if (!parsed.success) {
        return {
          content: [
            {
              type: "text",
              text: `Invalid arguments for ${opts.name}:\n${formatZodError(parsed.error)}`,
            },
          ],
          isError: true,
        };
      }

      try {
        const output = await opts.handler(parsed.data);

        if (opts.outputSchema) {
          const outParsed = opts.outputSchema.safeParse(output);
          if (!outParsed.success) {
            return {
              content: [
                {
                  type: "text",
                  text: `Invalid output from ${opts.name}:\n${formatZodError(outParsed.error)}`,
                },
              ],
              isError: true,
            };
          }
          return outParsed.data as McpToolResponse;
        }

        return output;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return {
          content: [
            { type: "text", text: `Error running ${opts.name}: ${message}` },
          ],
          isError: true,
        };
      }
    },
    listDefinition: {
      name: opts.name,
      description: opts.description,
      inputSchema: inputJsonSchema,
    },
  };
}