---
uid: module-building.how-module-building-works
description: "A module is a .NET project you design in the Module Builder, build into a package and install into an application. Learn the loop from design to generated code, the building blocks a module is made of, and where your agent fits in."
---

# How module building works

A module is a .NET project. You design it in the **Module Builder**, build it into a package and install it into an application.

Your agent can do every step for you. Knowing the steps tells you what to ask for, and where to look when you check the result.

## The loop from design to generated code

Every change to a module goes round the same loop, whether you make it or your agent does.

![The module-building loop: design, generate, write the output and build in your module; then install and check in a test application](images/module-building-loop.svg)

1. **Design it.** In the Module Builder, add a template for each kind of file the module generates (in any language or format), plus any stereotypes and settings that change what it generates.
2. **Generate.** Run the Software Factory on the module. It scaffolds the module's C# project: a class per template, already wired up, and typed APIs for your stereotypes and settings.
3. **Write output.** Implement what each template produces in C#—whether it emits C#, TypeScript, SQL, JSON, YAML, Markdown, or any other file format. This is the one part a design can't describe.
4. **Build it.** The build packages the module as an `.imod` file, such as `Acme.Modules.1.0.0.imod`.
5. **Install it.** A test application installs the module from a local module repository that points at the build folder.
6. **Check it.** Run the test application's Software Factory, review the changes, then build and run it.

Most fixes happen in step 3. Some need a design change in step 1.

![The Module Builder designer showing a module with one template selected, and the template's settings](images/module-builder-designer.png)
_A module in the Module Builder. A template can target C#, another language, data files, Markdown, or static content._

## The building blocks

Most modules start with one template and grow from there. Pick the block that matches the job:

| Building block | Use it when |
|----------------|-------------|
| **Template** ([C#](xref:module-building.templates-csharp.about-csharp-templates) · [File & other formats](xref:module-building.templates-general.file-templates)) | You want to generate a file in any language or format (C#, TypeScript, JSON, YAML, Markdown, SQL, or static files). _Single file_: one per application, such as a startup extension or `SKILL.md`. _File per model_: one per matching element, such as a handler for every command. |
| **[Stereotype definition](xref:module-building.stereotypes.about-stereotype-definitions)** | Users need to switch something on, or configure it, for one element. For example, marking an entity as audited. |
| **[Module settings](xref:module-building.module-settings)** | A choice applies to the whole application, such as which logging library to use. |
| **[Factory extension](xref:module-building.factory-extensions)** | Something has to happen during a Software Factory run, outside any one file. |
| **[Designer extension](xref:module-building.designer-extensions.about-designer-extensions)** | Your pattern needs new element types, associations or menu options in an existing designer. |
| **[Designer](xref:module-building.designers.designer-modelling)** | Your pattern needs a design surface of its own. This is rare. |
| **[Migration](xref:module-building.migrations)** | A new version of your module changes something users have already designed. |

> [!TIP]
> Let users say _what_ they want in the design, with stereotypes, settings and designer extensions. Let templates decide _how_ it becomes code.

## How a template produces a file

A template reads the design and builds a file from it. A _file per model_ template runs once for each matching element:

![A CreateOrder command in the design, a Command Handler template in your module, and the CreateOrderHandler.cs file it generates](images/template-to-file.svg)

Three things make this work:

- **Not just C# output.** While a module project is written in C#, templates can emit **any language or file format**: use **File Templates** for JSON, YAML, OCL, Markdown, indented text, or binary files, **Static Content Templates** to copy files verbatim, or dedicated language builders for TypeScript, HTML, SQL, Java, Kotlin, Dart, and Razor alongside C#. See [](xref:module-building.templates-general.file-templates).
- **[Structured file builders](xref:module-building.templates-csharp.csharp-file-builder-system).** Rather than concatenating raw text, builders for C#, Markdown, JSON/YAML (`DataFile`), and indented text (`IndentedFile`) model files as structured objects so Intent Architect handles formatting, imports, merging with hand-written code, and cross-module extensions.
- **[Roles](xref:module-building.templates-csharp.about-csharp-templates#where-the-file-goes).** When one template needs a type or file another template generates, it asks for it by role. Intent Architect fills in the right name and namespace, even across modules. See [](xref:module-building.templates-general.resolving-type-names).

## Where your agent fits in

Your agent goes round the same loop with the same tools you would use. It changes the design through Intent Architect, runs the Software Factory, writes the template code, builds the module and checks the result.

![Two sets of skills guide your agent through modelling, implementing and verifying a module while you stay in charge at three checkpoints: the design, the generated code, and the build](images/where-your-agent-fits.svg)

Two sets of skills guide it:

- **Built-in module-building skills**, shipped to every solution, cover the File Builder, reading designs, configuring designers and writing migrations.
- **The Module Builder AI Skills** application adds a workflow: prove a pattern in real code before templating it, keep versions and release notes in step, and leave Intent Architect's metadata alone.

You stay in charge of three checkpoints:

| Checkpoint | What you check |
|------------|----------------|
| **The design** | What the agent added to the Module Builder, before it writes code against it. |
| **The generated code** | The test application's Software Factory changes, reviewed like a pull request. |
| **The build** | The test application builds and runs. |

## Next steps

- [](xref:module-building.get-started.set-up-for-ai-module-building) - add a module and the AI skills to your solution, and connect a test application.
- [](xref:module-building.overview) - why build a module, and when it's the right fit.
