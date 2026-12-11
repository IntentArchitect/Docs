---
uid: how-to.change-what-another-module-generates
description: "Add to the code another module generates, such as an attribute on every entity, without forking it. Ask your agent to build a factory extension that adds [DebuggerDisplay] to every domain entity."
---

# Change what another module generates

Another module generates most of your code, and you need one thing different in it. Add a factory extension to your own module. It changes that output while the Software Factory runs, and the other module stays as it is, so you can still update it.

This guide asks an agent to add a `[DebuggerDisplay]` attribute to every domain entity through the `Acme.Modules` module, and installs it in the `Acme.Api` application.

## What you'll build

A factory extension that adds `[DebuggerDisplay]` to every entity class that Intent Architect's domain entity templates generate, so the debugger shows each entity's type and `Id`. The entity templates stay unchanged.

## What the module uses

| Building block | What it does here |
|----------------|-------------------|
| [Factory extensions](xref:module-building.factory-extensions) | Run code in the Software Factory that finds the other module's entity templates. |
| [C# File Builder](xref:module-building.templates-csharp.csharp-file-builder-system) | Add the attribute to each entity class before the file is written. |

## Ask your agent to build the extension

In the AI Assistant, say what should change in the generated code, and that the other module's templates stay as they are:

```text
Acme wants every domain entity to show its type and Id in the debugger. In Acme.Modules, add a factory extension that adds a [DebuggerDisplay] attribute to every entity class that Intent Architect's domain entity templates generate, without copying or changing those templates. Then install the new version in Acme.Api, run the Software Factory, build, and show me the Customer entity.
```

![The AI Assistant with the DebuggerDisplay request typed in](images/ask-agent-for-debugger-display.png)
_Say what changes in the generated code, and that the other module's templates stay as they are._

The agent adds an `EntityDebuggerDisplay` factory extension to `Acme.Modules`:

![The Module Builder with the EntityDebuggerDisplay factory extension selected](images/entity-debugger-display-extension.png)
_A factory extension has no template of its own. Its code changes what other templates produce._

Its code finds the entity templates by their role, `Domain.Entity`, and adds the attribute to each class as the file is built:

```csharp
var templates = application.FindTemplateInstances<ICSharpFileBuilderTemplate>(
    TemplateDependency.OnTemplate("Domain.Entity"));

foreach (var template in templates)
{
    if (template is not IIntentTemplate<ClassModel> { Model: var model })
    {
        continue;
    }

    template.CSharpFile.OnBuild(file =>
    {
        var @class = file.Classes.First();
        var idName = GetPrimaryKeyName(model);
        @class.AddAttribute(template.UseType("System.Diagnostics.DebuggerDisplay"),
            attribute => attribute.AddArgument($"\"{model.Name} (Id = {{{idName}}})\""));
    });
}
```

The agent's version also walks base classes when resolving the primary key and leaves alone any entity that already has its own `[DebuggerDisplay]`:

![EntityDebuggerDisplay.cs open in Intent Architect, highlighting the OnBuild hook that adds the DebuggerDisplay attribute](images/entity-debugger-display-code.png)
_Registering the change in `OnBuild` guarantees the target entity class is already constructed._

## Apply it in an application

The agent installed the new version in `Acme.Api`, ran the Software Factory and built the application. The Software Factory changed only the three entity files. `Customer`, `Order` and `Product` each gained the attribute:

![The generated Customer.cs, with the IntentTemplate line naming Intent.Entities.DomainEntity and the DebuggerDisplay attribute above the class](images/customer-with-debugger-display.png)
_The file still comes from the domain entity template. The extension added the attribute._

When you inspect a `Customer` in the debugger, it shows as `Customer (Id = …)`.

## Check the result

- The generated `Customer`, `Order` and `Product` entities have a `[DebuggerDisplay]` attribute.
- `Acme.Api` builds.
- The domain entity module is unchanged, so it updates as usual.

## Related

- [](xref:module-building.factory-extensions) - what a factory extension can change.
- [](xref:module-building.templates-csharp.csharp-file-builder-system) - change other templates' files.
