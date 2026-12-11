---
uid: module-building.migrations
description: "Reference for module migrations: how to run code on version updates, fresh installs, or uninstalls to update a consuming application's persisted metadata."
---

# Migrations

A **module migration** updates a consuming application's persisted metadata when it installs, uninstalls, or updates your module across a version boundary.

Templates regenerate code files, but they don't rewrite elements, packages, or folders that an earlier version of your module already saved in a consumer's designers. A migration edits that metadata automatically during install or update so existing applications match a fresh install.

## Migration types

In the **Module Builder**, right-click the package and select **Add Migrations** to create the **Module Migrations** container (at most one per module). Inside it, add any of three migration elements:

| Element | Menu option | Runs |
|---------|-------------|------|
| **Version Migration** | **Add Version Migration** | Once, the first time an application updates across the version in its name. |
| **On-Install Migration** | **Add On-Install Migration** | Once, on every fresh install of the module. |
| **On-Uninstall Migration** | **Add On-Uninstall Migration** | Once, when the module is uninstalled. |

> [!NOTE]
> Name each **Version Migration** element with the **exact Semantic Version** of the release that ships the change (for example, `1.13.0` or `1.2.0-pre.1`). Raise your module's version first so the target version is fixed before you create the element.

## What gets generated

Running the Software Factory on your module registers the migrations under `<migrations>` in `.imodspec` and generates a C# class for each element:

- **Version Migration** generates a class implementing `IModuleMigration` (for example, `1.13.0` generates `Migration_01_13_00`) with `Up()` and `Down()` methods.
- **On-Install Migration** and **On-Uninstall Migration** generate classes implementing `IModuleOnInstallMigration` (`OnInstall()`) and `IModuleOnUninstallMigration` (`OnUninstall()`).

The generated file uses `[assembly: DefaultIntentManaged(Mode.Merge)]`, so your constructor parameters and `Up()` / `Down()` / `OnInstall()` / `OnUninstall()` bodies are kept across regenerations. `ModuleId` and `ModuleVersion` stay `[IntentFully]`—rename the element in the Module Builder rather than editing `ModuleVersion` by hand.

```csharp
[IntentManaged(Mode.Merge)]
public class Migration_01_13_00 : IModuleMigration
{
    private readonly IPersistenceLoader _persistenceLoader;

    public Migration_01_13_00(IPersistenceLoader persistenceLoader)
    {
        _persistenceLoader = persistenceLoader;
    }

    [IntentFully]
    public string ModuleId => "Acme.Modules";

    [IntentFully]
    public string ModuleVersion => "1.13.0";

    public void Up()
    {
        var application = _persistenceLoader.LoadCurrentApplication();
        var designer = application.GetDesigners().SingleOrDefault(d => d.Id == "<designer-id>");
        var package = designer?.GetPackages(false, false).FirstOrDefault();

        // Update or remove obsolete elements, then save when changed.
        package?.Save();
    }

    public void Down()
    {
    }
}
```

## Editing consumer metadata

Inject `Intent.Persistence.V2.IPersistenceLoader` (from the `Intent.Persistence.SDK` NuGet package) into the migration constructor to load and edit the consumer's serialized designers:

- **Check the `Intent.Persistence.SDK` version in your `.csproj`.** The **Version Migration** template adds `Intent.Persistence.SDK` at an older pre-release version (`1.0.1-alpha.2`) that lacks `Intent.Persistence.V2`. Raise the package reference to `1.0.3` or later (matching the [compatibility table](xref:module-building.apis.backwards-compatibility#intentpersistencesdk)), and add it manually if your module only uses **On-Install** or **On-Uninstall** migrations.
- **Target elements directly by name, type, or parent ID** rather than assuming folder emptiness—a migration can run before or after the Software Factory relocates template outputs.
- **Test against an application still on the previous version** before publishing, to verify the migration upgrades existing metadata cleanly.

## Related

- [](xref:module-building.module-manifest) - how `<migrations>` is declared in `.imodspec`.
- [](xref:module-building.apis.backwards-compatibility) - `Intent.Persistence.SDK` and Intent Architect version requirements.
- [](xref:module-building.factory-extensions) - running code during every Software Factory run instead of once per version.
