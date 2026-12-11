---
uid: module-building.get-started.build-your-first-module-with-ai
description: "Tutorial: describe a pattern to your agent and get a module that generates it. Builds correlation ID handling into a module, installs it into an ASP.NET Core application and checks what it generates."
---

# Tutorial: Build your first module with AI

In this tutorial, you turn a pattern your team repeats by hand into a module. Any application that installs the module gets the pattern generated for it.

The pattern is **correlation IDs**: one ID per request, so you can follow a request through every log line and every service it calls. Every API should handle it the same way, which makes it a good first module.

You will:

1. Describe the pattern to your agent in one request.
2. Check the templates it added to your module.
3. Check the code the module generated in your test application.

It takes about 15 minutes, most of it waiting for the agent.

## Before you begin

Set up your solution as in [](xref:module-building.get-started.set-up-for-ai-module-building). You need:

- `Acme.Modules`, the Module Builder application.
- `Acme.Modules.AiSkills`, so your agent follows the module-building workflow.
- `Acme.Api`, an ASP.NET Core application to test the module in.

## Describe the pattern

Open the AI Assistant and describe the pattern as you would to a colleague: what it does, and where it should end up.

```text
Every API we build should handle correlation IDs the same way. Read the X-Correlation-ID header from each request, or create one if it's missing. Return it on the response, add it to the logging scope, and pass it on to outgoing HttpClient calls. Build this pattern into Acme.Modules so that any application that installs the module gets it. Prove it in Acme.Api first, then install the module there and show me what it generates.
```

![The AI Assistant with the correlation ID request typed in](images/ask-agent-for-correlation-ids.png)
_Say what the pattern does, which module it goes in, and where to test it._

> [!TIP]
> "Prove it first" matters. The workflow has the agent get the code right before it turns it into templates. Working code is much easier to template than an idea.

## Let the agent build it

The agent works through the module-building loop on its own. Expect it to take about 10 minutes. You'll see it:

1. **Prove the pattern.** It writes the middleware, the `HttpClient` handler and the registration code, then compiles and tests them until they work.
2. **Design the module.** It adds one C# template for each file to `Acme.Modules`.
3. **Write the templates.** It moves the proven code into each template, so the template produces exactly that code.
4. **Build and install.** It builds the module, installs it into `Acme.Api` and runs the Software Factory there.
5. **Check the result.** It builds `Acme.Api` and runs the Software Factory a second time, to make sure a re-run doesn't change anything.

Approve its tool requests as they come up, or pick a permission mode that lets it edit without asking.

When it's done, it tells you what it generated, what it checked, and anything it couldn't check.

## Check the templates

Open the **Module Builder** designer in `Acme.Modules`. The agent added three C# templates, one per generated file:

| Template | What it generates |
|----------|-------------------|
| `CorrelationIdMiddleware` | Middleware that reads or creates the ID, returns it on the response and adds it to the logging scope. |
| `CorrelationIdDelegatingHandler` | A handler that passes the ID on to outgoing `HttpClient` calls. |
| `CorrelationIdConfiguration` | `AddCorrelationId()` and `UseCorrelationId()`, the two methods that wire it all in. |

![The Module Builder designer with the three correlation ID templates, and the Role and Default Location of the selected template](images/correlation-templates-in-module-builder.png)
_Each template is a **Single File** template. Its **Role** and **Default Location** decide where its file lands._

Select a template to see its settings. Two of them matter most:

- **Role** names the place in the installing application where the file goes. If the application has no place for that role, or a `Default` one, the template is left unassigned and the Software Factory reports an error. See [Where the file goes](xref:module-building.templates-csharp.about-csharp-templates#where-the-file-goes).
- **Default Location** is the folder under that place. Here, it's `Correlation`.

> [!NOTE]
> Where the output lands is the setting agents most often get wrong first time. If files show up in the wrong folder, ask the agent to fix each template's **Role**, then reinstall the module.

## Check the generated code

In `Acme.Api`, the module generated a `Correlation` folder with the three files:

![CorrelationIdMiddleware.cs open in Intent Architect, generated into Acme.Api](images/generated-correlation-middleware.png)
_The `IntentTemplate` attribute names the template that generated the file, so you can always trace code back to its module._

It also wired the pattern into `Program.cs`, without a template for `Program.cs` itself:

```csharp
builder.Services.AddCorrelationId();
// ...
var app = builder.Build();

// Configure the HTTP request pipeline.
app.UseCorrelationId();
app.UseSerilogRequestLogging();
```

The `CorrelationIdConfiguration` template asks the template that owns `Program.cs` to add these lines. It doesn't edit the file itself. So the module works with any ASP.NET Core application, whether it starts up from `Program.cs` or `Startup.cs`.

Check two more things:

- **It builds.** Build `Acme.Api` in your IDE or with `dotnet build`.
- **A re-run changes nothing.** Run the Software Factory on `Acme.Api` again. The correlation ID files show no changes.

## Change it

Your module is now the one place the pattern lives. To change it, ask your agent, for example:

```text
Also add the correlation ID to the ProblemDetails responses Acme.Api returns.
```

The agent adds a fourth template, `CorrelationIdProblemDetailsFilter`, and has `AddCorrelationId()` register it. It rebuilds and reinstalls the module, and error responses from `Acme.Api` now include the ID:

```json
{ "status": 500, "traceId": "…", "correlationId": "pd-1" }
```

It leaves the files that generate `ProblemDetails` alone, because another module owns them. Check the result in `Acme.Api` as before. Every other application that installs the update gets the same change.

## What you learned

- **You describe the pattern; the agent builds the module.** Say what the code does, which module it goes in and where to test it.
- **A template is proven code.** The agent gets the code working first, then turns it into templates.
- **Role and Default Location decide where files land.** Check them first when output is in the wrong place.
- **Modules cooperate.** A module can add to files other modules own, such as `Program.cs`, without taking them over.

## Next steps

- [](xref:module-building.how-module-building-works) - the loop the agent followed, and the building blocks it used.
- [](xref:module-building.get-started.generate-code-from-your-models) - generate code from what people model in a designer, instead of one fixed file.
