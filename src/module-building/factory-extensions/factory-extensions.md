---
uid: module-building.factory-extensions
description: "What a factory extension is: code in a module that runs at chosen points of a Software Factory run, outside any one template. Covers when to use one instead of a template, the lifecycle hooks it can override, how to find other templates, and how to order extensions."
---
# Factory extensions

A **factory extension** is code in your module that runs during the Software Factory, at points you choose. A template produces one file. A factory extension doesn't produce a file of its own. It acts on the run as a whole: it can change what other templates build, look at the whole model, or do work once all the files are written.

Your agent adds one when a change doesn't belong to any single file. To build one, follow [](xref:how-to.change-what-another-module-generates).

## When to use one

| You want to | Use |
|-------------|-----|
| Generate a file, or a file per model element | A [C# template](xref:module-building.templates-csharp.about-csharp-templates) or [file template](xref:module-building.templates-general.file-templates) |
| Change the files another module generates, without copying its templates | A factory extension |
| Change the files your own templates generate | The template itself, unless the same change spans several templates |
| Apply one change across many templates, such as an attribute on every controller | A factory extension |
| Run a tool once the Software Factory has written its changes, such as a formatter | A factory extension |
| Register a source of metadata before the designers' models load | A factory extension |

If a template can do it, prefer the template. Its output is easier to find, and the Software Factory can tell you which template wrote what.

## Add one

In the **Module Builder**, right-click the package and select **New Factory Extension**. A factory extension has no settings of its own: its work is in code.

![The Module Builder filtered to the ControllerProblemDetailsResponse factory extension, with a comment describing what it does](images/factory-extension-in-module-builder.png)
_A factory extension in the Module Builder. The comment is optional._

Run the Software Factory on the module. It generates a class that inherits from `FactoryExtensionBase`, with examples of the hooks you can override. Delete the ones you don't need.

```csharp
[IntentManaged(Mode.Fully, Body = Mode.Merge)]
public class ControllerProblemDetailsResponse : FactoryExtensionBase
{
    public override string Id => "Acme.Modules.ControllerProblemDetailsResponse";

    [IntentManaged(Mode.Ignore)]
    public override int Order => 0;

    protected override void OnAfterTemplateRegistrations(IApplication application)
    {
        // Your logic here.
    }
}
```

The Software Factory merges the class body, so the methods you add stay. Add `[IntentManaged(Mode.Ignore)]` to any method you want it to leave untouched.

## The lifecycle hooks

Each hook runs once per Software Factory run, at one step of it. They run in this order:

| Hook | Runs | Typical use |
|------|------|-------------|
| `OnStart` | Once the Software Factory has started. | Setup that the other hooks need. |
| `OnBeforeMetadataLoad` | Before the designers' models load. | Register a custom metadata provider. |
| `OnAfterMetadataLoad` | Once the models have loaded. | Read or check the whole model. |
| `OnBeforeTemplateRegistrations` | Before templates are registered and created. | Rarely needed. |
| `OnAfterTemplateRegistrations` | Once every template instance exists, before any has built its file. | **The most common hook.** Find other templates and register changes to their files. |
| `OnBeforeTemplateExecution` | Before the templates produce their output. | Last changes to templates that depend on other templates' configuration. |
| `OnAfterTemplateExecution` | Once every template has produced its output. | Inspect the generated output. |
| `OnBeforeCommitChanges` | Before the changes are shown for review. | Final checks across all changes. |
| `OnAfterCommitChanges` | Once the changes are written to disk. | Run an external tool on the written files. |

To handle every step in one place, override `OnStep(IApplication application, string step)` instead. It's called for each step before the matching hook. The step names are in `ExecutionLifeCycleSteps`.

## Find other templates

From a hook, find template instances on `IApplication`:

```csharp
// Every instance of one template, by its template ID.
var controllers = application.FindTemplateInstances<ICSharpFileBuilderTemplate>(
    TemplateDependency.OnTemplate(ControllerTemplate.TemplateId));

// Every template that has a role, whichever module provides it.
var entities = application.FindTemplateInstances<ICSharpFileBuilderTemplate>("Domain.Entity");
```

Finding by template ID is precise, but needs the other module's package referenced by your module project. Finding by role doesn't, and keeps working if a different module fills that role.

> [!TIP]
> To find a template's ID, open a file it generated. The `IntentTemplate` attribute at the top of a C# file holds the ID.

Templates built with the [C# File Builder](xref:module-building.templates-csharp.csharp-file-builder-system) let you change their file before it's written. Register a callback with `CSharpFile.OnBuild` or `CSharpFile.AfterBuild`, and give it an order that runs after the other module's own changes:

```csharp
foreach (var template in controllers)
{
    template.CSharpFile.AfterBuild(file =>
    {
        // Change file.Classes, their methods, attributes and so on.
    }, 500);
}
```

## Order between extensions

When more than one extension handles the same step, the Software Factory runs them by `Order`, lowest first. Leave it at `0` unless your extension must run before or after another one.

## Depend on the module you change

If your extension changes another module's output, your module depends on that module. List it as a dependency in your `.imodspec`, so applications that install your module get it too. See [Use another module in yours](xref:module-building.module-distribution#use-another-module-in-yours).

## Related

- [](xref:how-to.change-what-another-module-generates) - build a factory extension with your agent.
- [](xref:module-building.templates-csharp.csharp-file-builder-system) - how C# files are built, and where you can change them.
- [](xref:module-building.debugging-modules) - step through your extension.
