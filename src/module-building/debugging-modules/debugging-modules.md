---
uid: module-building.debugging-modules
description: "How to find out why a module misbehaves: let your agent read the Software Factory logs, or attach a debugger to the Software Factory and step through your module's code."
---
# Debugging modules

When a module fails or generates the wrong output, start with the logs. Attach a debugger only when you need to step through the code yourself.

## Let your agent read the logs

Every Software Factory run writes a log file, with each step of the run and the full exception when something fails. Your agent can read these files, so you can describe the problem and ask it to find the cause, such as which template failed and on which element.

To read them yourself, select your profile icon on the toolbar, then **Open Logs Folder**. Software Factory runs log to the `software-factory` folder, one file per run, named `sf-<id>-<process-id>-<date>.log`.

## Attach a debugger

To step through your module's code, such as a template or factory extension:

1. Build your module in **Debug**, and install that build into your test application.
2. Set breakpoints in your module's code in your IDE, such as Visual Studio or Rider.
3. In Intent Architect, select the arrow next to **Run Software Factory** on the test application, then **Run with Debugging** (Shift+F5). The run pauses with an **Attach Debugger** dialog that shows its process ID.
4. In your IDE, attach to that process. In Visual Studio, select **Debug** > **Attach to Process**, and search for the process ID.
5. Select **OK** on the **Attach Debugger** dialog. The run continues, and stops at your breakpoints.

Your agent can also start a run with debugging, so you can attach and step through while it watches the result.

## Next steps

- [](xref:module-building.how-module-building-works) - where each part of a module runs.
