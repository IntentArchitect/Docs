---
uid: module-building.overview
description: "What module building is and why you'd do it: automate the patterns your team keeps writing, extend Intent Architect itself, put guardrails around your architecture, share agent skills from one place, and adapt what other modules generate."
---

# Build your own modules

Everything Intent Architect does comes from modules: the designers you model in, the code they generate, and the skills your agent follows. Intent Architect's own modules cover the common ground, such as Clean Architecture, ASP.NET Core and Entity Framework.

Module building is making your own. You capture how your team builds something once—whether C#, TypeScript, SQL, JSON, YAML, Markdown, or static files—and every application that installs the module gets it the same way.

Your AI agent does most of the building. You describe what you want, and check the result.

![One module, Acme.Logging, installed into three applications, each generating the same logging setup](images/one-module-many-applications.svg)

## Why build a module

### Automate a pattern you keep writing

- Your logging setup, the way you structure a service, or the wiring an in-house framework needs.
- Every application gets the same code, every time.
- Change the module, and every application that installs the update regenerates to match.

![Without a module, copy-pasted logging setups drift across applications; with Acme.Logging, updating the module once brings every application into sync](images/why-automate-pattern.svg)

### Extend Intent Architect itself

- Add element types, menu options and properties to an existing designer, such as marking an entity as audited.
- Create a designer for a concept your team works with, such as workflows or integrations.
- Add scripts that automate modelling tasks, so people and agents make the same change in one step.

![A designer extension adds a Mark as Audited option to the Domain designer context menu, applying the Audited stereotype and adding audit fields in one step](images/why-extend-intent.svg)

### Put guardrails around your architecture

- Instructions guide an agent. A module enforces: the same design always generates the same code.
- Settings and stereotypes offer the choices you allow, and only those.
- The Software Factory checks the code on every run, so drift shows up as a change to review.

![Instead of instructions alone, a Data Classification stereotype restricts choices to Public, Internal or Restricted, an AI rule guides agents before modelling, and the Software Factory checks generated DTOs for drift](images/why-guardrails.svg)

### Share agent skills from one place

- Generate the skills and rules agents follow in each application, such as how to add an endpoint your way.
- They stay current with each application's design.
- Publish the module once, and every team gets updates the same way as any other module.

![A skill template combines team endpoint conventions with each application's Services model to generate SKILL.md across every team's repositories](images/why-share-skills.svg)

### Adapt what other modules generate

- Add an attribute to every entity, register a service, or add middleware to the startup code.
- Intent Architect's modules stay unchanged, so you can still update them.

![Intent.Entities remains untouched while your factory extension hooks into CSharpFile.OnBuild to add DebuggerDisplay to generated entity classes](images/why-adapt-modules.svg)

## When a module is the right fit

Build a module when a pattern:

- repeats across applications, and
- can be described exactly: the same structure, registrations and conventions every time.

Leave work that needs judgement, such as business rules, to your agent.

> [!TIP]
> Check first whether an existing module already does the job. Browse them under **Modules** in these docs, or in any application's **Manage Modules** screen.

## Next steps

- [](xref:module-building.how-module-building-works) - what a module is made of, and how your agent builds one.
- [](xref:module-building.get-started.set-up-for-ai-module-building) - add a module and the AI skills to your solution.
- [](xref:module-building.get-started.build-your-first-module-with-ai) - build your first module.
- [Module building how-to guides](xref:how-to-guides#module-building) - one guide for each reason above, from the prompt to the result.
