---
uid: module-building.module-manifest
description: "Reference for the .imodspec module manifest: what the Module Builder writes and what you can change, every top-level element, the template, dependency, file and interoperability elements, and an annotated example."
---
# Module manifest

Every module has a manifest, an `.imodspec` file next to its project file. It tells Intent Architect what the module is, which versions of Intent Architect it works with, what it contains and which modules it needs.

The Module Builder writes most of the manifest for you each time you run the Software Factory on the module. You change it by hand only for what the Module Builder doesn't model, such as extra files or interoperability rules.

> [!NOTE]
> The Module Builder never lowers what you set by hand. It keeps a higher `version` than its own, and keeps dependencies and dependency versions you added that are higher than the ones it writes.

## Top-level elements

| Element                    | What it holds                                                                                                                                                                     |
|----------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `id`                       | The module's identifier, such as `Acme.Modules`. It must be unique.                                                                                                               |
| `version`                  | The module's version. See [Share and install modules](xref:module-building.module-distribution) for when to raise it.                                                              |
| `supportedClientVersions`  | The range of Intent Architect versions the module works with, such as `[5.1.0-a,7.0.0-a)`. Intent Architect hides the module from versions outside it.                                |
| `summary`                  | A one-line description, shown in the module list.                                                                                                                                 |
| `description`              | A longer description, shown in the module's details.                                                                                                                              |
| `authors`                  | Who wrote the module.                                                                                                                                                             |
| `iconUrl`                  | The module's icon, as a URL or a base64 data URI.                                                                                                                                 |
| `projectUrl`               | A link to the module's project or documentation.                                                                                                                                  |
| `tags`                     | Search tags. Not used by Intent Architect yet.                                                                                                                                    |
| `releaseNotes`             | Release notes in Markdown, inline or as a relative path such as `release-notes.md`. Shown in the module's details.                                                                |
| `templates`                | The module's [C#](xref:module-building.templates-csharp.about-csharp-templates) and [file/other-format](xref:module-building.templates-general.file-templates) templates. See [Templates](#templates). |
| `factoryExtensions`        | The module's [factory extensions](xref:module-building.factory-extensions), each with its `id` and whether it's `enabled`.                                                       |
| `dependencies`             | The modules this module needs, with their minimum versions. See [Dependencies](#dependencies).                                                                                    |
| `interoperability`         | Modules to install when another module is present. See [Interoperability](#interoperability).                                                                                    |
| `files`                    | The files packaged with the module, such as its `.dll`. See [Files](#files).                                                                                                      |
| `metadata`                 | The designer settings, packages and other metadata the module installs into applications.                                                                                       |
| `moduleSettings`           | [Settings](xref:module-building.module-settings) the module adds to the application's **Settings**.                                                                                |
| `moduleSettingsExtensions` | Options the module adds to another module's [settings](xref:module-building.module-settings#extend-another-modules-settings).                                                      |
| `migrations`               | The module's [migrations](xref:module-building.migrations), which run when it's installed, uninstalled or updated to a given version.                                               |

## Templates

Each `template` has an `id`, and can be turned off with `enabled="false"`.

| Element    | What it holds                                                                                                       |
|------------|---------------------------------------------------------------------------------------------------------------------|
| `role`     | The role the template fills. Other templates and modules can find it by role, and it decides the default output.     |
| `location` | The folder its files go in, relative to the template's output.                                                       |
| `config`   | Settings developers can override for the template in an application, such as `ClassName` and `Namespace` formulas. |

## Dependencies

Each `dependency` has an `id` and a minimum `version`. When an application installs your module, Intent Architect installs or updates the modules it depends on.

To install only part of a dependency, add `includeAssets` with a semicolon-separated list of what to install:

| Value                 | Installs                                            |
|-----------------------|-----------------------------------------------------|
| `factoryExtensions`   | The module's factory extensions, turned on.         |
| `applicationSettings` | The module's settings.                              |
| `designerMetadata`    | The module's designer metadata, such as stereotypes. |
| `designers`           | The module's designers.                             |
| `templateOutputs`     | The module's template outputs.                      |

These match the installation settings described in [About modules](xref:application-development.applications-and-solutions.about-modules). A dependency that's already installed with more assets isn't changed.

> [!NOTE]
> Older manifests use `metadataOnly="true"`. It still works, but `includeAssets` replaces it.

## Interoperability

An `interoperability` rule installs modules when another module is present in the application. Each `detect` names a module, and its `install` lists the packages to install when that module is installed:

```xml
<interoperability>
  <detect id="Intent.DomainEvents">
    <install>
      <package id="Intent.EntityFrameworkCore.Interop.DomainEvents" version="4.1.0" />
    </install>
  </detect>
</interoperability>
```

Use it to bring in the module that connects two independent modules, only when an application has both.

## Files

Each `file` has a `src`, relative to the module's build output. The Module Builder adds the module's own `.dll` and `.pdb`:

```xml
<files>
  <file src="$outDir$/$id$.dll" />
  <file src="$outDir$/$id$.pdb" />
</files>
```

Add a `file` for each other assembly your module needs at run time, such as a library it references. Add `inspect="false"` to stop Intent Architect searching an assembly for templates and other module components.

## Example

A manifest, with long sections shortened to `...`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<package>
  <id>Acme.Modules</id>
  <version>1.11.0</version>
  <supportedClientVersions>[5.1.0-a,7.0.0-a)</supportedClientVersions>
  <summary>Acme's patterns for Intent Architect applications.</summary>
  <description>Acme's patterns for Intent Architect applications.</description>
  <authors>Acme</authors>
  <iconUrl>data:image/svg+xml;base64,...</iconUrl>
  <releaseNotes>release-notes.md</releaseNotes>
  <templates>
    <template id="Acme.Modules.ScheduledJob" externalReference="1e7b37ae-3329-4dee-8de2-da953b0a1b90">
      <config>
        <add key="ClassName" description="Class name formula override (e.g. '${Model.Name}')" />
        <add key="Namespace" description="Class namespace formula override (e.g. '${Project.Name}'" />
      </config>
      <role>Infrastructure</role>
      <location>ScheduledJobs</location>
    </template>
    ...
  </templates>
  <factoryExtensions>
    <factoryExtension id="Acme.Modules.ControllerProblemDetailsResponse" externalReference="f99a740c-e471-47f4-bfa2-2a444e62fd02" />
  </factoryExtensions>
  <dependencies>
    <dependency id="Intent.AspNetCore.Controllers" version="7.1.15" />
    <dependency id="Intent.Modelers.Services" version="4.0.17" />
    ...
  </dependencies>
  <files>
    <file src="$outDir$/$id$.dll" />
    <file src="$outDir$/$id$.pdb" />
  </files>
  <metadata>
    ...
  </metadata>
  <moduleSettings />
  <moduleSettingsExtensions />
  <migrations />
</package>
```

## Related

- [](xref:module-building.module-distribution) - version, package and install your module.
- [](xref:module-building.apis.backwards-compatibility) - which Intent Architect versions your module can support.
