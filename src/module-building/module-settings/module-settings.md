---
uid: module-building.module-settings
description: "Reference for module settings: how to add application-wide or user-wide settings groups in the Module Builder, configure fields and options, extend another module's settings, and read settings in templates."
---

# Module settings

**Module settings** let applications configure your module as a whole from Intent Architect's **Settings** screen. Use a [stereotype definition](xref:module-building.stereotypes.about-stereotype-definitions) when a choice belongs on one model element, and module settings when it applies to the whole application or user.

## Application settings vs. user settings

When you add a settings group, its **Configuration** stereotype sets **Settings Type**:

| Settings Type | Where it is stored | Use it for |
|---------------|--------------------|------------|
| **Application Settings** | In the application's `.application.config`, shared through Git. | Choices that affect generated code for everyone on the team, such as enabling a launch profile or choosing a logging sink. |
| **User Settings** | In the developer's local user settings, outside the repository. | Per-developer preferences or local paths that shouldn't be committed. |

## Add a settings group

In the **Module Builder**, right-click the package and select **New Settings Group** to add a **Module Settings Configuration** element. Its name becomes the section title in **Settings** (for example, `Acme Settings`).

Right-click the settings group and select **Add Field** to add each setting (**Module Settings Field Configuration**). Its **Field Configuration** stereotype controls how the field renders:

| Property | What it sets |
|----------|--------------|
| **Control Type** | `Text Box`, `Number`, `Checkbox`, `Switch`, `Text Area`, `Select`, or `Multi-Select`. |
| **Default Value** | Value used when the developer hasn't changed the setting. |
| **Hint** | Helper text shown under the field in **Settings**. |
| **Is Required** | Whether the field must have a value. |
| **Is Active Function** | JavaScript expression returning whether the field is shown and active based on other field values. |
| **Is Required Function** | JavaScript expression returning whether the field is required dynamically. |
| **Order Priority** | Number controlling field order inside the group. |

For **Select** and **Multi-Select** fields, right-click the field and select **Add Option** to add each allowed choice.

## Extend another module's settings

To add fields to a settings group defined by another module (such as **API Settings**), install that module into your Module Builder application with **Install Designer Metadata** (see [Use another module in yours](xref:module-building.module-distribution#use-another-module-in-yours)).

Then right-click your package, select **New Settings Extension**, set its target type to the other module's settings group, and add fields to it with **Add Field**.

## Read settings in templates and factory extensions

Running the Software Factory on your module registers the settings in your `.imodspec` (under `<moduleSettings>` or `<moduleSettingsExtensions>`) and generates a `Settings/ModuleSettingsExtensions.cs` file with typed accessors for every group and field.

Read them from `ExecutionContext.Settings` in a template or `application.Settings` in a factory extension:

```csharp
if (ExecutionContext.Settings.GetAcmeSettings().IncludeBehindGatewayLaunchProfile())
{
    // Add the gateway launch profile.
}
```

## Related

- [](xref:module-building.stereotypes.about-stereotype-definitions) - per-element metadata in designers.
- [](xref:module-building.module-manifest) - how `<moduleSettings>` and `<moduleSettingsExtensions>` are declared.
- [](xref:module-building.templates-csharp.about-csharp-templates) - using settings inside templates.
