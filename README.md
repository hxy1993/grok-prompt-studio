# Grok Prompt Studio

A small, dependency-free VS Code extension that helps developers build with
**Grok (xAI)**: insert ready-made Grok prompt templates for everyday coding
tasks, and turn selected code into a Grok API chat-completions request
payload you can send with your own API key (BYOK).

- No runtime dependencies — plain JavaScript only.
- No hard-coded API key, ever. Your key stays in your VS Code settings.

## Features

- **Prompt templates at your cursor** — four built-in templates:
  - **Code Review** — bugs, security, performance, readability, concrete fixes
  - **Explain Code** — step-by-step explanation for a fellow developer
  - **Generate Tests** — happy path, boundaries, error and edge cases
  - **Debug** — ranked root causes, smallest fix, and a check that proves it
- Templates **wrap your selection**: select code, run a command, and the
  prompt is inserted with your code embedded in a fenced block. With no
  selection, a placeholder version is inserted at the cursor instead.
- **Build Grok API Payload** — select code, pick a task, and the extension
  builds an OpenAI-compatible `chat/completions` request for
  `https://api.x.ai/v1/chat/completions` and copies it to your clipboard,
  ready to paste into curl, a script, or an API client.
- **BYOK & configurable** — the model name and (optional) API-key setting
  come from VS Code settings; the key is never embedded in the payload.

## Commands

Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and search for
"Grok Prompt Studio":

| Command | What it does |
| --- | --- |
| Grok Prompt Studio: Insert Prompt Template… | Pick a template, insert it at the cursor / wrapping the selection |
| Grok Prompt Studio: Insert Code Review Prompt | Insert the code-review template |
| Grok Prompt Studio: Insert Explain Code Prompt | Insert the explain-code template |
| Grok Prompt Studio: Insert Generate Tests Prompt | Insert the generate-tests template |
| Grok Prompt Studio: Insert Debug Prompt | Insert the debug template |
| Grok Prompt Studio: Build Grok API Payload from Selection | Build a chat-completions payload from the selected code + chosen task and copy it to the clipboard |

## Settings

| Setting | Default | Description |
| --- | --- | --- |
| `grokPromptStudio.model` | `grok-4` | Grok model name used in generated payloads. Change it to any model your xAI account can access. |
| `grokPromptStudio.apiKey` | `""` (empty) | Your xAI / Grok API key (BYOK). Only notes that a key is configured — generated payloads never contain the key itself; send it in the `Authorization: Bearer <key>` header. |

## Install

### Option A — Run in the Extension Development Host (for development)

1. Open this folder in VS Code.
2. Press `F5` (Run > Start Debugging). A new VS Code window opens with
   Grok Prompt Studio loaded.
3. Open any code file in that window and run the commands above.

### Option B — Package and install a VSIX

Requires Node.js (for `npx`) and VS Code.

```bash
npx @vscode/vsce package
# creates grok-prompt-studio-0.1.0.vsix
code --install-extension grok-prompt-studio-0.1.0.vsix
```

Or in VS Code: Extensions panel → `…` menu → **Install from VSIX…** and
pick the generated file.

## Usage

1. Select a function in your editor.
2. Run **Grok Prompt Studio: Build Grok API Payload from Selection** and
   pick e.g. *Generate Tests*.
3. Paste the clipboard contents into your API client. It looks like:

```json
{
  "method": "POST",
  "url": "https://api.x.ai/v1/chat/completions",
  "headers": {
    "Content-Type": "application/json",
    "Authorization": "Bearer <your grokPromptStudio.apiKey>"
  },
  "body": {
    "model": "grok-4",
    "messages": [
      { "role": "system", "content": "You are Grok, a helpful AI assistant…" },
      { "role": "user", "content": "Write unit tests for the code below…" }
    ],
    "temperature": 0.2,
    "stream": false
  }
}
```

Or skip the API entirely: run any *Insert … Prompt* command and paste the
resulting prompt straight into Grok chat.

## Project layout

```
extension.js    VS Code activation + command handlers (only file that uses `vscode`)
lib/prompt.js   Pure helpers: templates, payload builder — no `vscode` dependency
test/smoke.js   Plain-Node smoke tests for lib/prompt.js
package.json    Extension manifest (commands, activation events, settings)
```

## Development / tests

No `npm install` needed — there are no dependencies.

```bash
node --check extension.js
node --check lib/prompt.js
node --check test/smoke.js
node test/smoke.js        # or: npm test
```

## Screenshots

<!-- TODO: add screenshots before publishing -->
- _Placeholder: Command Palette showing the Grok Prompt Studio commands._
- _Placeholder: A generated payload pasted from the clipboard._
- _Placeholder: Settings page showing `grokPromptStudio.model` / `grokPromptStudio.apiKey`._

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 xiaoyu huang.
