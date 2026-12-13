---
uid: ai.intent-mcp-server
description: "How the Intent MCP server lets external AI agents like Claude Code and Copilot drive Intent's designers directly, with an end-to-end worked example."
---
# Intent MCP Server

Intent Architect exposes an MCP (Model Context Protocol) server that lets external AI coding agents - Claude Code, Codex, GitHub Copilot, GitHub Copilot CLI, Cursor, Kiro, OpenCode and others - connect to Intent Architect and take over the parts of the codebase that Intent Architect manages, while the agent continues handling the rest of the code as normal.

Connecting is a single click per agent from the Intent MCP tab in AI Configuration. Intent Architect's built-in skills and rules are added to that agent's native folders from the **Skills and Rules** tab. See [](xref:ai.configuration#2-intent-mcp), and [](xref:how-to.use-claude-code-cursor-or-copilot) to choose between this and running your agent in Intent Architect's chat.

## How it works

When an MCP-aware agent starts a session in a repository that contains an Intent Architect solution (`.isln` file), the Intent MCP server automatically provides the agent with full instructions for how to use Intent Architect. The agent then:

- Uses Intent Architect's designers for anything that must be modelled - API contracts, domain entities, service interfaces, persistence schema, and so on.
- Writes bespoke code directly for everything else - business logic, custom queries, integration glue.

The agent handles the coordination between these two modes automatically. You give it a single instruction describing what you want; it decides what to model and what to code.

## Usage notes

The Intent MCP server instructions tell MCP clients that they must check for the existence of a `.isln` file and if found the client must use an MCP server tool to get full Intent Architect usage instructions. This means that MCP clients should automatically get all the guidance they need to be able to effectively use Intent Architect with no additional instructions needed.

Those instructions list the built-in skills an external agent can carry out with its own file tools, so it can invoke the right skill for the phase of work it is in. Skills that need Intent Architect's chat, such as the `sdd-*` Spec-Driven Development flow, need your agent running in Intent Architect as a [CLI agent](xref:ai.cli-agents).

### Running on a machine with no display

An agent on a build agent or VM can drive a headless Intent Architect, signed in with an Organization Access Token. See [](xref:ai.headless-mode).

## Example: Building a feature with Claude Code

Suppose you are working on a solution managed by Intent Architect and you ask Claude Code:

> "Make this a basic online ordering system with typical endpoints, also include an endpoint to get basic stats of orders for a customer."

Claude Code, connected to the Intent MCP server, will:

1. **Detect the Intent solution** and load the full Intent Architect working instructions.
2. **Model the domain** - create `Order`, `OrderItem`, and related entities in the Domain designer, setting up persistence mappings and relationships.
3. **Define the API surface** - add commands and queries in the Services designer: `CreateOrder`, `GetOrderById`, `GetOrdersByCustomer`, `GetOrderStatsForCustomer`, and so on, with appropriate DTOs.
4. **Run the Software Factory** - Intent generates controllers, handlers, repositories, migrations, and all the surrounding infrastructure code.
5. **Implement business logic** - write the handler bodies for commands and queries (the parts Intent intentionally leaves for you), protected with `[IntentIgnoreBody]` so regeneration never overwrites them.
6. **Verify the build** - confirm the solution compiles and tests pass before reporting completion.

The result is a fully working feature: the structural and architectural parts are correct by construction (Intent managed), and the business logic is implemented by the agent. You never had to manually wire up routing, DTOs, persistence, or DI - and the agent never had to guess at your architectural conventions.
