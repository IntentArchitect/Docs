---
uid: how-to.generate-a-standard-pattern
description: "Build a setup your team repeats, such as logging, into a module, and every application that installs it gets the same code. Ask your agent to prove the pattern in an application, turn it into a template, and install the module."
---

# Generate a standard pattern in every application

If every new API means copying the same logging setup from the last one, build it into a module instead. Every application that installs the module gets the same code, and when the pattern changes, you change it in one place.

You describe the pattern, and your agent does the rest. It gets the code working in a real application first, turns it into a template in your module, then installs the module and checks what it generates. This guide builds Acme's standard logging setup into the `Acme.Modules` module and installs it into the `Acme.Api` application.

## What you'll build

Acme's APIs all log the same way: Serilog writes JSON to the console, every log event carries the application name and the environment, and the request log leaves out the health check endpoints.

The module generates that setup into each application as an `AcmeLogging` class, with two extension methods: `AddAcmeLogging()` and `UseAcmeRequestLogging()`. It also wires both into the application's startup code. When the setup changes, such as a new property on every log event, you update the module, and every application that installs the update regenerates to match.

## What the module uses

| Building block | What it does here |
|----------------|-------------------|
| [C# template](xref:module-building.templates-csharp.about-csharp-templates) | Generates the `AcmeLogging` class into each application, and adds the two calls to its startup code. |
| [NuGet packages](xref:module-building.templates-csharp.about-csharp-templates#nuget-packages) | Add the Serilog packages the class needs to the application's project. |

## Ask your agent to build the module

In the AI Assistant, describe the pattern as you'd describe it to a colleague: what the code does, which module it goes in, and where to try it.

```text
Every Acme API should log the same way: Serilog writes JSON to the console, every log event carries the application name and the environment, and the request log leaves out the health check endpoints. In Acme.Modules, add templates that generate this setup as our own files, such as an AcmeLogging class with the extension methods Program.cs calls, so any application that installs the module gets it. Prove it in Acme.Api first, then install the new version there, run the Software Factory, build, and show me what it generated.
```

![The AI Assistant with the logging setup request typed in](images/ask-agent-for-logging-setup.png)
_Say what the pattern does, which module it goes in, and where to prove it._

The agent writes the logging setup by hand in `Acme.Api` first, then builds and runs the application to check it. Once it works, the agent adds a template to `Acme.Modules` and moves the proven code into it, so the template produces exactly that code.

## Answer the agent's design questions

When a choice is yours to make, the agent asks instead of guessing. `Acme.Api` already had Intent Architect's Serilog module installed, which sets up logging its own way. So the agent asked whether Acme's setup should replace it or sit on top of it:

![The agent asks whether AcmeLogging should replace or layer on top of the Serilog module, with Replace it recommended](images/agent-asks-about-serilog.png)
_Each option says what it means for your application. The agent recommends one._

Choosing **Replace it** gives each application one logging setup, owned by your module. The agent removed the Serilog module from `Acme.Api` as part of the change. Expect the whole run to take about 15 minutes.

## Check the template in your module

Open the **Module Builder** designer in `Acme.Modules`. The agent added one C# template, `AcmeLogging`:

![The Module Builder with the AcmeLogging template selected, showing its Role and Default Location](images/acme-logging-template.png)
_**Role** and **Default Location** decide where the file goes in each application._

Its **Role** places the file with the application's other logging configuration, in a `Logging` folder. Any application that installs the module gets the file in the same place.

## Check the result in your application

The agent installed the new module version in `Acme.Api`, ran the Software Factory and built the application. The `AcmeLogging` class is in the `Logging` folder of the API project:

![The generated AcmeLogging.cs open in Intent Architect, with AddAcmeLogging adding the Application and Environment properties and the JSON console sink](images/generated-acme-logging.png)
_The `IntentTemplate` attribute names the template that generated the file._

`Program.cs` calls both methods, without a template for `Program.cs` itself:

```csharp
builder.Services.AddAcmeLogging();
// ...
app.UseCorrelationId();
app.UseAcmeRequestLogging();
```

The agent also ran the application to prove it works. Check the same things:

- Every log line is JSON, with `Application` and `Environment` on it.
- A request to the health check endpoint writes no request-log line. A failing one is still logged.
- `Acme.Api` builds.

Every other Acme API gets the same setup when it installs the module.

## Related

- [](xref:module-building.get-started.build-your-first-module-with-ai) - the tutorial this guide builds on.
- [](xref:module-building.templates-csharp.about-csharp-templates) - what a C# template is, and where its file goes.
- [](xref:module-building.module-distribution) - share the module with other teams.
