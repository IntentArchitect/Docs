---
uid: how-to.share-agent-skills-from-a-module
description: "Ship the skills your agents follow with your module, kept current with each application's design. Ask your agent to add an acme-add-endpoint skill that states your endpoint conventions and lists the commands and queries the application already has."
---

# Share your team's agent skills from a module

When every developer's agent needs the same conventions, copying skill files between Git repositories goes stale fast. Ship the skill in a module instead. Every application that installs the module gets the skill, kept current with that application's design.

This guide asks an agent to add an `acme-add-endpoint` skill to the `Acme.Modules` module and install it in the `Acme.Api` application. Then an agent in `Acme.Api` uses it.

## What you'll build

An `acme-add-endpoint` skill that each application gets when it installs the module. It states Acme's endpoint conventions:

- one command or query per endpoint;
- kebab-case routes under `api/`;
- a validator for every command.

It also lists what the application's Services designer already has, so agents add to it instead of starting something new. The Software Factory regenerates the skill on every run, so the list stays current.

## What the module uses

| Building block | What it does here |
|----------------|-------------------|
| [File templates](xref:module-building.get-started.generate-agent-skills-from-a-module) | Generate the skill's `SKILL.md` into the application, where agents find it, and fill in the list from the Services designer. |

## Ask your agent to build the skill

In the AI Assistant, say what agents get wrong, and what the skill should tell them:

```text
Acme developers keep asking their agents to add endpoints, and the agents don't follow our conventions. In Acme.Modules, add an agent skill called acme-add-endpoint that every application gets when it installs the module. It should explain Acme's conventions: one command or query per endpoint, kebab-case routes under api/, and a validator for every command. It should also list the services the application already has in its Services designer, so agents extend those instead of creating new ones. Then install the new version in Acme.Api, run the Software Factory and show me the skill it generated.
```

![The AI Assistant with the acme-add-endpoint request typed in](images/ask-agent-for-endpoint-skill.png)
_Say what agents get wrong, and what the skill should tell them._

The agent adds the skill's template to `Acme.Modules`, installs the new version in `Acme.Api` and runs the Software Factory there. The skill lands in the application's `.agents/skills/acme-add-endpoint` folder.

`Acme.Api` models its endpoints as commands and queries, with no services. So the skill says that, and lists the commands and queries by folder instead:

![The generated SKILL.md, with the Customers folder listing its commands and queries, DeactivateCustomerCommand among them](images/acme-add-endpoint-skill.png)
_The list comes from the Services designer. This shot was taken after the next step, so it already includes `DeactivateCustomerCommand`._

## Use the skill in your application

In a new chat in `Acme.Api`, ask for an endpoint without restating the conventions:

```text
Add an endpoint that deactivates a customer.
```

The agent loads the `acme-add-endpoint` skill before it models anything:

![The AI Assistant's tool calls, with Using acme-add-endpoint skill highlighted](images/agent-uses-the-skill.png)
_Expand the agent's tool calls to see which skills it used._

Following the skill, the agent adds `DeactivateCustomerCommand` to the existing `Customers` folder, with the route `api/customers/{id}/deactivate`. It also adds an `IsActive` attribute and a `Deactivate()` operation to `Customer`, and a validator for the command:

![The Services designer with DeactivateCustomerCommand selected in the Customers folder, showing its PUT route, and the command calling Customer's Deactivate operation on the diagram](images/deactivate-customer-command.png)
_The new command sits with its neighbours in `Customers`, and its route follows the convention._

After the Software Factory runs, the skill lists `DeactivateCustomerCommand` too, so the next agent sees it.

## Check the result

- `Acme.Api` has the generated `acme-add-endpoint` skill, listing its commands and queries by folder.
- The new endpoint follows the conventions: one command, a kebab-case route and a validator, in the existing `Customers` folder.
- After the Software Factory runs, the skill lists the new command.

## Related

- [](xref:module-building.get-started.generate-agent-skills-from-a-module) - the tutorial on generating skills from a module.
- [](xref:module-building.templates-general.file-templates#distributing-agent-skills-and-instructions) - how `AI.Context.Skills`, `SKILL.md` front-matter, and `contentHash` work when distributed.
- [](xref:module-building.module-distribution) - share the module with other teams.
