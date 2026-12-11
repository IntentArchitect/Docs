---
uid: module-building.get-started.set-up-for-ai-module-building
description: "Ask your agent to add a Module Builder application and the Module Builder AI Skills to your solution, and connect a test application, so you can build a module and see what it generates in one place."
---

# Set up for AI-assisted module building

Before you build a module, give it a home. One request to your agent adds everything you need to your solution:

- **A Module Builder application**, where you design the module.
- **The Module Builder AI Skills**, which teach your agent how to build it.
- **A test application** that installs the module, so you can see what it generates.

![The Acme solution after set-up: Acme.Modules builds a package into a local repository, Acme.Api installs it, and Acme.Modules.AiSkills guides your agent](images/solution-layout.svg)

This guide uses a solution called `Acme`, with an ASP.NET Core application, `Acme.Api`, as the test application. Any application will do, but ideally pick the kind your module is for.

## Ask your agent to set up the solution

Open the solution, then the AI Assistant, and describe what you want:

```text
Set this solution up for building our own Intent Architect modules. Add a Module Builder application called Acme.Modules for C# templates, and add the Module Builder AI Skills so you follow the module-building workflow. Then connect it to Acme.Api so I can install the module there and test what it generates.
```

![The AI Assistant with the set-up request typed in](images/ask-agent-to-set-up.png)
_One request sets up the module, the AI skills and the test application._

> [!TIP]
> Name the module after your organization or the pattern it generates. The name becomes the module's identity when people install it.

## Answer the agent's questions

Before it creates anything, the agent asks you to confirm a few choices:

| Question | What to answer |
|----------|----------------|
| **Components** | The core designer and C# support are always included. Add **Domain** or **Services** only if your templates will read those designs. You can add them later. |
| **Agents folder** | The folder your agent tool uses, such as `.claude` for Claude Code. |
| **AI skills application name** | The skills live in their own application, next to your module. |

## Let the agent build it

The agent then sets everything up, checking as it goes:

1. Adds `Acme.Modules` and runs its Software Factory, which generates the module's C# project.
2. Builds the module. Even with no templates yet, it packages as `Acme.Modules.1.0.0.imod`.
3. Adds the AI skills application and runs its Software Factory, which writes the workflow and skills into your repository.
4. Adds a module repository to `Acme.Api` that points at the module's build folder.

This takes a few minutes. The agent tells you what it set up when it's done.

## Check what the agent set up

**1. Solution Explorer shows the two new applications** next to your test application.

![Solution Explorer showing Acme.Api, Acme.Modules and Acme.Modules.AiSkills](images/solution-explorer-module-apps.png)
_The test application, the module and the AI skills, side by side._

**2. The Module Builder designer opens** when you open `Acme.Modules`. It's empty until you add your first template.

**3. The test application can find your module.** Right-click `Acme.Api`, select **Manage Modules...**, open **Browse**, and set **Repository** to the one the agent added. `Acme.Modules` is listed.

![The Modules screen for Acme.Api, browsing the local repository, with Acme.Modules listed](images/manage-modules-local-repository.png)
_The test application installs your module from the folder it's built into._

> [!NOTE]
> Don't install the module yet. An empty module generates nothing. Install it once it has a template.

## Set it up by hand

You can do the same without an agent:

1. In Solution Explorer, right-click the solution and select **Create new application...**. Under **Module Building**, choose **Intent Module Builder**. Repeat with **Intent Module Builder AI Skills**.
2. Run the Software Factory on the module application, then build its project in your IDE or with `dotnet build`.
3. In the test application, open **Manage Modules** and add a module repository that points at the module's build folder. See [](xref:application-development.applications-and-solutions.how-to-manage-repositories).

## Next steps

- [](xref:module-building.get-started.build-your-first-module-with-ai) - describe a pattern to your agent and get a module that generates it.
- [](xref:module-building.how-module-building-works) - the loop your agent follows from design to generated code, and the building blocks it uses.
