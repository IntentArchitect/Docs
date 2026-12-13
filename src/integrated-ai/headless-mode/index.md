---
uid: ai.headless-mode
description: "Run Intent Architect headless on a Linux machine with no display, signed in with an Organization Access Token, so an MCP client can drive it with no person involved."
---
<!-- markdownlint-disable MD033 -->
<!-- markdownlint-disable MD060 -->
# Running Intent Architect Headless

<!-- Workaround to align the column widths consistently -->
<style>
table th:first-of-type {
    width: 375px;
}
</style>

Intent Architect can run headless: with no windows, signed in with an Organization Access Token (OAT) instead of a person's account, and driven through the [Intent MCP Server](xref:ai.intent-mcp-server). This lets an AI agent on a machine nobody sits at, such as a build agent or an Ubuntu VM, model, generate and build with Intent Architect.

> [!NOTE]
> Headless mode is supported on Linux with the Intent Architect AppImage, from Intent Architect 5.4.8.

## Reasons to run headless

- **Unattended agents.** An agent running in a pipeline or on a VM can use Intent Architect's designers and Software Factory without anyone signing in or watching a window.
- **No display needed.** On a machine with no display, the AppImage provides a virtual one itself.
- **Side by side.** Instances signed in with the same headless OAT don't log each other out, so several machines or agents can run at once.

## Prerequisites

- **The Intent Architect AppImage** for Linux. See [Downloading the AppImage](#downloading-the-appimage).
- **Xvfb, xauth and FUSE.** On Ubuntu:

  ```bash
  sudo apt-get install xvfb xauth libfuse2t64
  ```

  On Ubuntu releases before 24.04 the FUSE package is `libfuse2`.
- **An Organization Access Token that can run headless instances.** See below.

## Downloading the AppImage

`https://updates.intentarchitect.com/latest-final.json` always describes the latest release of Intent Architect, with a download URL for each platform:

```json
{
  "version": "5.4.8",
  "downloadUrls": {
    "linux": { "x64": "https://cdn.intentarchitect.com/client/v5/intent-architect-v5-5.4.8.AppImage" },
    "windows": { "x64": "https://cdn.intentarchitect.com/client/v5/Intent%20Architect%20v5%20Setup%205.4.8.exe" },
    "macos": { "universal": "https://cdn.intentarchitect.com/client/v5/Intent%20Architect%20v5-5.4.8-universal.dmg" }
  }
}
```

To download the latest AppImage and make it executable (this uses `jq`, which on Ubuntu is installed with `sudo apt-get install jq`):

```bash
url=$(curl -fsSL https://updates.intentarchitect.com/latest-final.json | jq -r '.downloadUrls.linux.x64')
curl -fL -o intent-architect.AppImage "$url"
chmod +x intent-architect.AppImage
```

Running this again later replaces the AppImage with the newest release.

## Getting an Organization Access Token

Please contact us and we will create an OAT for your organization with **Can Run Headless Instances** enabled. You can request as many as you need, and optionally an expiry date for each.

An Intent Architect instance signed in with a headless OAT:

- Has every permission a fully licensed user has, so an agent can save designers, run the Software Factory and apply its changes.
- Isn't limited to one signed-in instance at a time.
- Stops being able to sign in when the token expires, or when your organization no longer has an active license.

Treat the token as a secret: anyone who has it can use Intent Architect as your organization. Store it in your pipeline's or machine's secret store, not in source control.

## Connecting an MCP client

Set these two environment variables for the Intent MCP Server, which the MCP client starts:

|Environment variable|Description|
|---|---|
|`INTENT_HEADLESS`|`true` (or `1`) to have the MCP server use only headless Intent Architect instances, launching one when none is running.|
|`INTENT_ORGANIZATION_ACCESS_TOKEN`|The headless OAT. The MCP server passes it on to the instance it launches.|

For example, to add the Intent MCP Server to Claude Code:

```bash
claude mcp add intent-architect \
  -e INTENT_HEADLESS=true \
  -e INTENT_ORGANIZATION_ACCESS_TOKEN=<token> \
  -- /path/to/intent-architect.AppImage --mcp-server
```

Or in an MCP client's JSON configuration:

```json
{
  "mcpServers": {
    "intent-architect": {
      "command": "/path/to/intent-architect.AppImage",
      "args": ["--mcp-server"],
      "env": {
        "INTENT_HEADLESS": "true",
        "INTENT_ORGANIZATION_ACCESS_TOKEN": "<token>"
      }
    }
  }
}
```

There's nothing to start beforehand. The first tool call that needs Intent Architect, `create_solution` for example, launches a headless instance and waits for it to sign in, which takes a few seconds. Later calls reuse that instance. A headless MCP server never uses an Intent Architect window someone has open, and a normal MCP server never uses a headless instance.

## Running Intent Architect headless directly

You can also start a headless instance yourself, for example to check a token works:

```bash
export INTENT_HEADLESS=true
export INTENT_ORGANIZATION_ACCESS_TOKEN=<token>
./intent-architect.AppImage
```

Once signed in, it prints:

```text
[headless] Signed in to Intent Architect as "<token name>" of <organization> with the organization access token.
```

and keeps running until it's stopped. If it can't sign in, it writes the reason to stderr and exits with code `1`.

Instead of the environment variables, you can pass these options:

|Option|Description|
|---|---|
|`--intent-headless`|Run headless. Same as `INTENT_HEADLESS=true`.|
|`--organization-access-token=<token>`|The OAT to sign in with. Same as `INTENT_ORGANIZATION_ACCESS_TOKEN`. The environment variable keeps the token out of the machine's process list, so prefer it.|

An OAT is only accepted in a headless launch.

## How it works

- When it runs headless with no `DISPLAY` set, the AppImage starts Intent Architect in a virtual display with `xvfb-run`.
- A headless instance never shows a window or a dialog. Anything that would need a person, such as signing in interactively, makes it exit with the reason on stderr instead.
- When the MCP server launches a headless instance, the instance carries on running after the MCP session ends, and the next session reuses it.

## Troubleshooting

### "Headless Intent Architect needs a display and there is none"

Xvfb isn't installed. Install it as described in [Prerequisites](#prerequisites), or set `DISPLAY` to a display the machine has.

### "Signing in with the organization access token failed: Invalid token"

The token is wrong, has expired, or your organization no longer has an active license. Check the full token was copied, including its `ia_oat_` prefix, and contact us if it should still be valid.

### "Intent Architect needs to sign in, which a headless instance can't do"

No OAT was supplied. Set `INTENT_ORGANIZATION_ACCESS_TOKEN`, or pass `--organization-access-token=<token>`.

### The MCP client reports "Timed out waiting for a new Intent Architect instance to open"

`INTENT_HEADLESS` isn't set for the MCP server, so it tried to open a normal window, which a machine with no display can't show. Set `INTENT_HEADLESS=true` in the MCP server's environment.

### Finding out why a headless launch failed

When a headless instance the MCP server launched exits before it's ready, the MCP tool call fails with the reason the instance gave. Its stderr is kept, while it starts, in `/tmp/intent-architect-headless/`. Intent Architect's own logs are in `/tmp/IntentArchitect/logs/`.
