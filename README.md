# mikes-mcp-template

MCP server template for Surfer SEO integration

> **⚠️ Important SurferSEO API Information**
>
> - **Authentication**: API keys are required for most requests. Contact `support@surferseo.com` to obtain one. All requests must be made over HTTPS.
> - **No Sandbox**: There is **no sandbox environment** for testing. Any API queries you run will count toward your live account limits.
> - **Webhooks**: Webhooks are available for events like SurferAI query status or Content Score changes. To set up, you need an HTTPS endpoint that responds with `200 OK`. Verification is handled via a `Verification-Key` header.

## MCP Server Development Conventions

- Use z.object for all top-level schemas.
- Export inferred types for handler signatures: type Input = z.infer<typeof InputSchema>.
- Prefer narrow types (e.g., url: z.string().url()).
- Validate at the boundary; fail fast; return flattened errors for UX clarity.
- Keep implementation minimal and focused; centralize complexity in createTool/createPrompt.

*This MCP is designed to run locally on the Claude Desktop App*

### Tools

- **example-tool**: An example tool that echoes back the provided message. Replace this with your actual tool implementation.
- **get-terms**: Get NLP terms and keywords from a Surfer SEO Content Editor. Returns terms for SEO optimization with filtering options for NLP terms and heading terms.
- **get-structural-guidelines**: Get structural guidelines from a Surfer SEO Content Editor including recommended word count, heading count, paragraph count, and image count ranges.
- **get-content**: Get the HTML content from a Surfer SEO Content Editor. Returns the current article content being edited.
- **update-content**: Push updated HTML content to a Surfer SEO Content Editor. Use this after optimizing content with NLP terms.

### Prompts

- **seo_guidelines**: Fetch structural guidelines and NLP terms from a Surfer Content Editor (by ID) and present them in an artifact.
- **optimize_content**: Pull content, structural guidelines, and NLP terms from Surfer, optimize the content, and push the update back to the editor.

### Resources

- **current-date** (`time://current`): Get the current date and time as structured JSON data.

## Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/mikes-mcp-template.git
   cd mikes-mcp-template
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Build the project:**
   ```bash
   npm run build
   ```

## Configuration

### 1. Environment Variables

Copy the example environment file and add your values:

```bash
cp .env.example .env
```

Edit `.env` and set your Surfer SEO API key:

```env
SURFER_API_KEY=your_surfer_api_key_here
```

> Get your API key from [app.surferseo.com](https://app.surferseo.com/).

### 2. Claude Desktop Configuration

Add the server to your Claude Desktop configuration file:

**Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
**macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "mikes-mcp-template": {
      "command": "node",
      "args": ["C:\\path\\to\\mikes-mcp-template\\dist\\index.js"],
      "env": {
        "SURFER_API_KEY": "your_surfer_api_key_here"
      }
    }
  }
}
```

*Note: Replace `C:\\path\\to\\mikes-mcp-template` with the actual absolute path to your project directory.*

*Restart Claude Desktop to apply the changes.*

## Project Structure

```
mikes-mcp-template/
├── src/
│   ├── index.ts           # Main entry point, registers tools/prompts/resources
│   ├── surfer-client.ts   # Surfer SEO API client utility
│   ├── schemas/
│   │   ├── tooling.ts     # Tool definition helpers and types
│   │   └── prompts.ts     # Prompt definition helpers and types
│   ├── tools/
│   │   ├── index.ts       # Tool exports and registration array
│   │   ├── example-tool.ts # Example tool implementation
│   │   ├── get-terms.ts   # Surfer SEO get-terms tool
│   │   ├── get-structural-guidelines.ts # Surfer SEO structural guidelines tool
│   │   ├── get-content.ts # Surfer SEO get content tool
│   │   └── update-content.ts # Surfer SEO update content tool
│   └── prompts/
│       ├── index.ts       # Prompt exports and registration array
│       ├── example-prompt.ts # SEO guidelines prompt
│       └── optimize-content.ts # Full optimization workflow prompt
├── dist/                  # Compiled JavaScript output
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

## Adding New Tools

1. Create a new file in `src/tools/` (e.g., `my-tool.ts`)
2. Define your input schema using Zod
3. Use `createTool()` to create the tool definition
4. Export the tool and add it to `src/tools/index.ts`

Example:
```typescript
import { z } from "zod";
import { createTool } from "../schemas/tooling";

const InputSchema = z.object({
  param: z.string().describe("Parameter description"),
});

export const myTool = createTool({
  name: "my-tool",
  description: "What my tool does",
  inputSchema: InputSchema,
  async handler(args) {
    // Your implementation
    return {
      content: [{ type: "text", text: "Result" }],
    };
  },
});
```

## Adding New Prompts

1. Create a new file in `src/prompts/` (e.g., `my-prompt.ts`)
2. Define your variables schema using Zod
3. Use `createPrompt()` to create the prompt definition
4. Export the prompt and add it to `src/prompts/index.ts`

Example:
```typescript
import { z } from "zod";
import { createPrompt } from "../schemas/prompts";

const VarsSchema = z.object({
  topic: z.string().describe("The topic"),
});

export const myPrompt = createPrompt({
  name: "my_prompt",
  description: "What my prompt does",
  varsSchema: VarsSchema,
  handler: async ({ topic }) => {
    return {
      messages: [
        {
          role: "user",
          content: { type: "text", text: `Content about ${topic}` },
        },
      ],
    };
  },
});
```

---