---
uid: module-building.get-started.generate-agent-skills-from-a-module
description: "Tutorial: have a module generate an agent skill into every application that installs it. The skill tells coding agents how to use what the module generates, and lists the test data builders from the Domain designer so it stays current."
---

# Tutorial: Generate agent skills from a module

Your module now generates correlation ID handling and test data builders. A coding agent working in `Acme.Api` doesn't know that. Left alone, it may read the `X-Correlation-ID` header itself, or build test data by hand.

In this tutorial, the module also generates an **agent skill**: a Markdown file that tells agents how to use what the module generated. Every application that installs the module gets it, and because the module writes it from the design, it stays current.

You will:

1. Ask your agent for a template that generates the skill.
2. Check how the template reads the whole Domain designer at once.
3. Add an entity yourself, and see the skill update.

It takes about 15 minutes.

## Before you begin

Complete [](xref:module-building.get-started.build-your-first-module-with-ai) and [](xref:module-building.get-started.generate-code-from-your-models). This tutorial builds on the templates and entities from both.

## Ask for the skill

Say what agents should know, what to read it from, and where it goes:

```text
Coding agents working in our applications should know how to use what Acme.Modules generates. Make the module generate a Claude Code skill into every application that installs it. The skill should tell agents to read the correlation ID the middleware already resolved, never to generate their own or read the header directly, and to build test data with the generated builders. List the builders from the Domain designer, so the list stays current. Install it into Acme.Api and show me the skill.
```

![The AI Assistant with the skill request typed in](images/ask-agent-for-a-skill.png)
_Say what agents should do, and what they should never do._

The agent adds a template, installs the module and runs the Software Factory, as before. When it's done, `Acme.Api` has a new skill:

![SKILL.md for acme-conventions open in Intent Architect, generated into Acme.Api](images/generated-skill.png)
_The `template-id` in the front matter names the template that generated the skill._

The skill is short and specific. Its rules use the real names of what the module generated:

```markdown
## Correlation ID

- Read the resolved value from `HttpContext.Items[CorrelationIdMiddleware.ItemKey]` and cast it to `string`.
- Never generate your own correlation ID. No `Guid.NewGuid()` for one: a second value will not match the logs, the response header or the problem details.
- Never read the `X-Correlation-ID` header (`CorrelationIdMiddleware.HeaderName`) yourself.

## Test data builders

- `CustomerBuilder` (namespace `Acme.Api.Application.UnitTests`) builds `Customer`.
- `OrderBuilder` (namespace `Acme.Api.Application.UnitTests`) builds `Order`.
```

> [!NOTE]
> The agent wrote the skill to `.agents/skills/acme-conventions/SKILL.md`, next to the skills other modules generate in `Acme.Api`. Claude Code reads skills from `.claude/skills/`. If your agent tool doesn't read `.agents/skills/`, ask the agent to change where the template writes the file.

## Check how the template reads the model

Open the **Module Builder** designer in `Acme.Modules` and select the new `AcmeConventionsSkill` template.

![The Module Builder designer with the AcmeConventionsSkill template selected: a Single File template with a Lookup Type source over the Domain designer's Class elements](images/skill-template-in-module-builder.png)
_A **Single File** template with a **Lookup Type** source gets every element of its **Model Type** at once._

It's a **File Template**, because it generates Markdown, not C#. Compare it with the earlier templates:

| Setting | Correlation ID templates | `TestDataBuilder` | `AcmeConventionsSkill` |
|---------|--------------------------|-------------------|------------------------|
| **Type** | **Single File** | **File Per Model** | **Single File** |
| **Designer** and **Model Type** | None | **Domain**, **Class** | **Domain**, **Class** |
| **Model** | None | One entity | Every entity, as a list |
| **Files** | One | One per entity | One |

In code, the template's model is the list of all entities. For each one, it asks the Software Factory for the builder the `TestDataBuilder` template generated, and uses that builder's real class name and namespace:

```csharp
var builderLines = Model
    .Where(c => !c.IsAbstract)
    .OrderBy(c => c.Name, StringComparer.Ordinal)
    .Select(c => (Entity: c, Builder: ExecutionContext.FindTemplateInstance<IClassProvider>(TestDataBuilder.TestDataBuilderTemplate.TemplateId, c)))
    .Where(x => x.Builder != null)
    .Select(x => $"- `{x.Builder.ClassName}` (namespace `{x.Builder.Namespace}`) builds `{x.Entity.Name}`.")
    .ToList();
```

It finds `CorrelationIdMiddleware` the same way. So if a template changes a class name or namespace, the skill follows. It never names a class that doesn't exist.

## Add an entity and watch the skill follow

In `Acme.Api`, open the **Domain** designer and add a `Product` entity with a `Name` (`string`) and a `Price` (`decimal`). Save, then run the Software Factory on `Acme.Api`.

![The Software Factory changes for Acme.Api after adding Product, with SKILL.md changed and ProductBuilder.cs created](images/model-change-updates-skill.png)
_One new entity creates its builder, and adds one line to the skill._

Apply the changes. `SKILL.md` now lists the new builder:

```markdown
- `CustomerBuilder` (namespace `Acme.Api.Application.UnitTests`) builds `Customer`.
- `OrderBuilder` (namespace `Acme.Api.Application.UnitTests`) builds `Order`.
- `ProductBuilder` (namespace `Acme.Api.Application.UnitTests`) builds `Product`.
```

Nobody edited the skill. The next agent that works in `Acme.Api` reads the current list.

## What you learned

- **A module can guide agents, as well as generate code.** A skill tells agents how to use what the module generated, and what never to do.
- **Generated guidance stays current.** The skill is written from the design on every Software Factory run, like any other output.
- **A Lookup Type source gives a template every element at once.** Use it for one file that lists or summarizes many elements.
- **Templates can find each other's output.** `FindTemplateInstance` gives you the real names another template generated, so references never go stale.

## Next steps

- [](xref:module-building.templates-general.file-templates#distributing-agent-skills-and-instructions) - how `AI.Context.Skills` output anchors, `SKILL.md` front-matter, and `contentHash` work.
- [](xref:module-building.module-distribution) - publish your module, so every team gets the same code and the same guidance.
- [](xref:module-building.how-module-building-works) - the building blocks of a module, and when to use each.
