---
uid: module-building.templates-general.file-templates
description: "Reference for generating non-C# output from Intent Architect modules: File Templates (JSON, YAML, OCL, Markdown, indented text, custom formats, binary files), Static Content Templates, and dedicated language template modules."
---

# File and non-C# templates

A module's own code is written in C#, **but its output is not limited to C#**. Modules can generate any text or binary file—TypeScript, Java, Kotlin, Dart, HTML, SQL, Razor, JSON, YAML, Markdown, config files, scripts, or static assets.

For generating `.cs` files with the C# File Builder, see [](xref:module-building.templates-csharp.about-csharp-templates). For every other output format, use a **File Template**, a **Static Content Template**, or a language-specific template module.

## File Templates

The core `Intent.ModuleBuilder` module includes **File Template** (`New File Template` on the package context menu). It supports the same **File Per Model**, **Single File**, and **Custom** registration types as C# templates, and generates any text or binary file.

Under **File Settings**, set **Output File Content** to `Text` (the default) or `Binary`, then choose a **Templating Method**:

| Templating Method | Best for | Output extension |
|-------------------|----------|------------------|
| **Data File Builder** | Structured config and data files (`DataFile`). Choose `JSON`, `YAML`, `OCL`, or `Custom`. | `.json`, `.yaml`, `.ocl`, or custom |
| **Markdown File Builder** | Agent skills (`SKILL.md`), READMEs, and documentation (`MarkdownFile`). | `.md` |
| **Indented File Builder** | Indentation-structured files such as scripts, Dockerfiles, or custom DSLs (`IndentedFile`). | Any **File Extension** |
| **String Interpolation** | Simple text files built from a C# template string. | Any **File Extension** |
| **T4 Template** | Legacy text templates (`.tt`). See [](xref:module-building.templates-general.about-t4-templates). | Any **File Extension** |
| **Custom** | Full control in C# over `TransformText()` (or `TransformBytes()` for `Binary` output). | Any **File Extension** |

Like the [C# File Builder](xref:module-building.templates-csharp.csharp-file-builder-system), **Data File Builder**, **Markdown File Builder**, and **Indented File Builder** expose an in-memory model (`DataFile`, `MarkdownFile`, or `IndentedFile`) so [factory extensions](xref:module-building.factory-extensions) and other templates can inspect or extend the file before it is written.

### Example: generating Markdown from the model

In `Acme.Modules`, the `AcmeAddEndpointSkill` template uses a **File Template** with **Markdown File Builder** to generate `.agents/skills/acme-add-endpoint/SKILL.md` from the Services model:

```csharp
MarkdownFile = new MarkdownFile("SKILL", relativeLocation: "acme-add-endpoint")
    .WithFrontMatter(fm =>
    {
        fm.Set("name", "acme-add-endpoint");
        fm.Set("description", "Use when you add or change an HTTP endpoint in an Acme application.");
        fm.Set("template-id", TemplateId);
    })
    .OnBuild(file =>
    {
        file.WithSection("Existing endpoints", section =>
        {
            foreach (var query in Model)
            {
                section.AddListItem($"`{query.Name}`");
            }
        }, 2);
    });
```

## Distributing agent skills and instructions

When a module ships agent skills or instruction files, three pieces work together so they install cleanly and update safely across teams:

### 1. Output anchors (`AI.Context.Skills` and `AI.Context.Instructions`)

`Intent.Modules.Common` adds `.agents/skills` (anchored as `AI.Context.Skills`) and `.agents/instructions` (`AI.Context.Instructions`) to consuming applications' **Codebase Structure**.

Set your template's **Role** to `AI.Context.Skills` (and **Default Location** or `MarkdownFile`'s `relativeLocation` to your skill folder name, such as `acme-add-endpoint`). When another team installs your module, the Software Factory writes `.agents/skills/acme-add-endpoint/SKILL.md` automatically—without hardcoding paths. If a team uses a different agent folder (such as `.claude/skills`), they can move that **Template Output** in **Codebase Structure** and subsequent runs follow it there.

### 2. How `SKILL.md` front-matter works

`MarkdownFile.WithFrontMatter(...)` writes a YAML header at the top of the generated `SKILL.md`:

```yaml
---
name: acme-add-endpoint
description: Use when you add or change an HTTP endpoint in an Acme application.
template-id: Acme.Modules.AcmeAddEndpointSkill
contentHash: D184B725E069C8669A8D44A8A65AC852FA9B761DB72A56F07621BF5927833EDA
---
```

| Field | Who sets it | What it does |
|-------|-------------|--------------|
| `name`, `description` | Your template | Advertises the skill and when an agent should load it (read by Intent Architect, Claude Code, GitHub Copilot CLI, Cursor, Codex, and other skill-aware harnesses). |
| `argument-hint`, `short-description` | Your template (optional) | `argument-hint` shows expected arguments in slash-command autocomplete; `short-description` supplies a concise one-line summary for skill indexes. |
| `template-id` | Your template (optional) | Records which module template generated the skill. |
| `contentHash` | Software Factory (automatic) | SHA-256 hash of the generated document (front-matter minus `contentHash`, plus body), used to detect local edits. |

### 3. Safe updates vs. developer edits (`WithContentHashing`)

`MarkdownBaseTemplate` enables `WithContentHashing = true` by default. On each Software Factory run:

1. Intent Architect strips `contentHash` from the existing `SKILL.md` on disk, hashes the remaining content, and compares it against the stored `contentHash`.
2. **If the hash matches**, nobody edited the file by hand—so the Software Factory regenerates `SKILL.md` with any module updates or model changes (for example, newly added commands or entities) and writes a new `contentHash`.
3. **If the hash differs**, a developer customized `SKILL.md`—so the Software Factory leaves their version untouched instead of overwriting it.

Set `WithContentHashing = false` in your template constructor only if you always want the module to overwrite `SKILL.md` unconditionally.

## Static Content Templates

Use **Static Content Template** (**New Static Content Template**) when a module needs to copy a folder of files verbatim into an application—for example `.editorconfig`, `CONTRIBUTING.md`, workflow definitions, images, or template scaffolding—without generating each line in C#.

- Place the files under your module's `content/` folder (or a subfolder set via **Content Subfolder**).
- Configure **Role** and **Default Location** to control where the files land in the consuming application.
- Files matching **Binary File Globbing Patterns** (such as `*.png`, `*.jpg`, `*.pdf`) are copied as binary; all other files are treated as text.

## Other programming languages

Install the matching Module Builder extension module into your Module Builder application to get language-specific templates and file builders alongside or instead of C#:

| Target output | Module & menu option |
|---------------|----------------------|
| TypeScript (`.ts`) | `Intent.ModuleBuilder.TypeScript` (**New Typescript Template**) |
| HTML (`.html`) | `Intent.ModuleBuilder.Html` (**New Html File**) |
| SQL (`.sql`) | `Intent.ModuleBuilder.Sql` (**New Sql Template**) |
| Java (`.java`) | `Intent.ModuleBuilder.Java` (**New Java File**) |
| Kotlin (`.kt`) | `Intent.ModuleBuilder.Kotlin` (**New Kotlin File**) |
| Dart (`.dart`) | `Intent.ModuleBuilder.Dart` (**New Dart Template**) |
| C# (`.cs`), Razor (`.cshtml` / `.razor`) | `Intent.ModuleBuilder.CSharp` (**New C# Template**, **New Razor Template**) |

## Related

- [](xref:module-building.templates-csharp.about-csharp-templates) - registration types, output targeting, and `.cs` templates.
- [](xref:how-to.share-agent-skills-from-a-module) - build a Markdown **File Template** with your agent.
- [](xref:module-building.module-manifest) - how templates and roles appear in `.imodspec`.
