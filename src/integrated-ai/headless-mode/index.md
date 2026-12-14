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

## Running in GitHub Copilot's sandbox VM

When using the GitHub Copilot coding agent, each session runs inside an ephemeral sandbox VM that does not have Intent Architect or its Linux prerequisites pre-installed, and has outbound network access restricted by a firewall. Instead of pointing the MCP configuration directly at an AppImage, use a Python bootstrap script that provisions the VM at MCP server startup and then launches Intent Architect.

### 1. Add the bootstrap script

Save the following script (for example, as `intent_mcp.py` in your repository):

```python
import hashlib
import os
import shutil
import subprocess
import sys
import tempfile

URL = "https://cdn.intentarchitect.com/client/v5/intent-architect-v5-5.4.8.AppImage"
SHA256 = "a929f9a112a201d7d35ad4f5ccfbb86b1a1f5dffb7e21a55375e2e074d2f9227"


def fail(message):
    print("Intent MCP bootstrap: " + message, file=sys.stderr)
    sys.exit(1)


def bootstrap():
    provision_env = os.environ.copy()
    provision_env.pop("INTENT_ORGANIZATION_ACCESS_TOKEN", None)
    provision_env.pop("COPILOT_MCP_INTENT_OAT", None)
    packages = set()
    for command, package in (
        ("curl", "curl"),
        ("unshare", "util-linux"),
        ("xvfb-run", "xvfb"),
        ("Xvfb", "xvfb"),
        ("xauth", "xauth"),
    ):
        if not shutil.which(command):
            packages.add(package)

    try:
        if packages:
            if not shutil.which("apt-get"):
                fail("missing prerequisites and apt-get is unavailable")
            prefix = [] if os.geteuid() == 0 else ["sudo", "-n"]
            subprocess.run(
                prefix + ["apt-get", "update", "-qq"],
                env=provision_env,
                stdout=sys.stderr,
                check=True,
            )
            subprocess.run(
                prefix + ["apt-get", "install", "-y", "--no-install-recommends"]
                + sorted(packages),
                env=provision_env,
                stdout=sys.stderr,
                check=True,
            )

        scratch = tempfile.mkdtemp(prefix="intent-mcp-")
        image = os.path.join(scratch, "intent.AppImage")
        subprocess.run(
            ["curl", "-fsSL", "--connect-timeout", "20", "--max-time", "180", "-o", image, URL],
            env=provision_env,
            check=True,
        )
        digest = hashlib.sha256()
        with open(image, "rb") as source:
            for chunk in iter(lambda: source.read(1024 * 1024), b""):
                digest.update(chunk)
        if digest.hexdigest() != SHA256:
            fail("AppImage SHA-256 mismatch")
        os.chmod(image, 0o755)
        subprocess.run(
            [image, "--appimage-extract"],
            cwd=scratch,
            env=provision_env,
            stdout=subprocess.DEVNULL,
            check=True,
        )
        app = os.path.join(scratch, "squashfs-root", "AppRun")
        if not os.path.isfile(app):
            fail("AppImage extraction did not produce AppRun")

        namespace = []
        if os.geteuid() == 0:
            namespace = ["unshare", "--user", "--map-user=1000", "--map-group=1000", "--"]
        if subprocess.run(
            namespace + ["unshare", "-Ur", "true"],
            env=provision_env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        ).returncode != 0:
            fail("user namespaces unavailable; refusing Electron's no-sandbox fallback")
        child_env = os.environ.copy()
        child_env.update({"APPIMAGE": image, "APPIMAGE_EXTRACT_AND_RUN": "1", "TMPDIR": scratch})
        command = namespace + [app, "--mcp-server"]
        os.execvpe(command[0], command, child_env)
    except (OSError, subprocess.CalledProcessError) as error:
        fail("provisioning failed: " + str(error))


if __name__ == "__main__":
    bootstrap()
```

At startup, the script:

- Strips `INTENT_ORGANIZATION_ACCESS_TOKEN` and `COPILOT_MCP_INTENT_OAT` from the provisioning environment so the token is not exposed to `apt-get` or `curl`.
- Installs any missing system prerequisites (`curl`, `util-linux`, `xvfb`, `xauth`) via `apt-get`.
- Downloads the pinned Intent Architect AppImage, verifies its `SHA256` checksum, and extracts it with `--appimage-extract` so FUSE is not required in the VM.
- Ensures Linux user namespaces are available (mapping UID/GID 1000 when running as `root`) and replaces itself with `AppRun --mcp-server`.

> [!NOTE]
> `URL` and `SHA256` pin a specific Intent Architect AppImage release (`5.4.8` in the example above). Update both values when moving to a newer release.

### 2. Add the OAT as a Copilot secret

In your GitHub repository, go to **Settings > Environments > copilot** and add a secret named `COPILOT_MCP_INTENT_OAT` containing your headless Organization Access Token. GitHub Copilot only passes environment secrets prefixed with `COPILOT_MCP_` to custom MCP servers.

### 3. Allowlist `intentarchitect.com` in the Copilot firewall

In your repository or organization **Settings > Copilot > Coding agent**, add `intentarchitect.com` to the custom firewall allowlist. This allows the sandbox VM to download the AppImage and lets Intent Architect authenticate with your OAT.

### 4. Configure the MCP server

In your repository's **Settings > Copilot > Coding agent > MCP configuration**, add the `intent-architect` server entry:

```json
{
  "mcpServers": {
    "intent-architect": {
      "type": "local",
      "command": "python3",
      "args": ["/absolute/path/to/intent_mcp.py"],
      "env": {
        "INTENT_HEADLESS": "true",
        "INTENT_ORGANIZATION_ACCESS_TOKEN": "$COPILOT_MCP_INTENT_OAT"
      },
      "tools": ["*"]
    }
  }
}
```

Replace `/absolute/path/to/intent_mcp.py` with the absolute path to `intent_mcp.py` inside the sandbox VM.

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
