---
uid: module-building.templates-general.resolving-type-names
description: "Reference for resolving type names in templates: GetTypeName, AddTypeSource, UseType, the generated Get<Template>Name methods, roles and collection formats, with C# File Builder examples."
---
# Resolving type names

A template often needs the name of a type it doesn't generate itself: the entity class another template generates, the type of an attribute in the design, or a library type such as `ILogger`. Don't build these names by convention. Ask the template for them, with `GetTypeName` and `UseType`.

These methods return the name to write, and they also:

- add the `using` directives the file needs;
- record the other template as a dependency, so the projects reference each other when the files are in different projects;
- apply the right collection and nullable format, such as `IEnumerable<OrderDto>` or `string?`.

Building names yourself means handling all of that by hand, and it breaks the first time a namespace, a project or a collection changes.

> [!TIP]
> When an AI agent writes your templates, the built-in `file-builder-expert` skill already follows these rules. Use this page to review what it wrote.

## Choose a method

| You need                                                       | Use                                                                    |
|----------------------------------------------------------------|------------------------------------------------------------------------|
| The type of an attribute, parameter or property in the design  | `GetTypeName(element.TypeReference)`, plus `AddTypeSource` for types other templates generate |
| The class another template generates for the same model        | The generated `this.Get<Template>Name()`                               |
| The class another template generates for a different model     | The generated `this.Get<Template>Name(model)`                          |
| The class a template in another module generates               | `GetTypeName("<template ID or role>", model)`                          |
| A type from .NET or a library                                  | `UseType("Namespace.Type")`                                            |
| Facts about a type, such as whether it's a collection          | `GetTypeInfo(element.TypeReference)`                                   |

## Resolve types from the design

`GetTypeName(typeReference)` resolves the type an element points to. The `IntegrationEvent` template in the Acme sample uses it for each property:

```csharp
CSharpFile.OnBuild(file =>
{
    var record = file.Records.First();
    record.AddPrimaryConstructor(ctor =>
    {
        foreach (var property in Model.Properties)
        {
            ctor.AddParameter(GetTypeName(property.TypeReference), property.Name.ToPascalCase());
        }
    });
});
```

For a property of type `Guid` this gives `Guid`. For `string` with **Is Collection** set, it gives `IEnumerable<string>`.

Basic types like `string` and `Guid` come from type definitions. A language's type resolver maps them; for C#, it reads the `C#` stereotype on the type definition for the name and namespace, which is how `Guid` adds `using System;`.

### Add type sources for generated types

When a property's type is something a template generates, such as another integration event or a DTO, `GetTypeName` needs to know which templates to look in. Add each one with `AddTypeSource` in the constructor:

```csharp
public IntegrationEventTemplate(IOutputTarget outputTarget, IntegrationEventModel model) : base(TemplateId, outputTarget, model)
{
    AddTypeSource(TemplateId);                // other integration events
    AddTypeSource("Domain.Enum");             // enums, by role

    CSharpFile = new CSharpFile(this.GetNamespace(), this.GetFolderPath())
        .AddRecord($"{Model.Name}", record => { });
    // ...
}
```

`AddTypeSource` takes a template ID or a role. Without it, `GetTypeName` falls back to the element's name: the code may still compile when both files share a namespace, but there's no `using` and no project reference when they don't.

## Resolve another template's class

### Generated Get&lt;Template&gt;Name methods

For each template, the Module Builder generates extension methods in the module's `TemplateExtensions.cs`. For a Single File template:

```csharp
public static string GetAcmeErrorCodesName(this IIntentTemplate template)
{
    return template.GetTypeName(AcmeErrorCodesTemplate.TemplateId);
}
```

For a File Per Model template there are two: one for the calling template's own model, and one that takes the model:

```csharp
public static string GetScheduledJobName<T>(this IIntentTemplate<T> template) where T : ScheduledJobModel
{
    return template.GetTypeName(ScheduledJobTemplate.TemplateId, template.Model);
}

public static string GetScheduledJobName(this IIntentTemplate template, ScheduledJobModel model)
{
    return template.GetTypeName(ScheduledJobTemplate.TemplateId, model);
}
```

Call them with `this.`, because they're extension methods:

```csharp
@class.ImplementsInterface(this.GetScheduledJobName());
```

### By template ID or role

For a template in another module, call `GetTypeName` with its template ID or role and the model. The Acme `TestDataBuilder` template finds the entity class for each Domain class by the `Domain.Entity` role:

```csharp
CSharpFile.OnBuild(file =>
{
    var entityType = GetTypeName("Domain.Entity", Model);
    // ...
});
```

A role decouples your template from the module that fills it. Any template whose **Role** is `Domain.Entity` is found, whichever module it's in, so another module can replace the entity template without breaking yours. Set a template's role in its settings in the Module Builder. See [Where the file goes](xref:module-building.templates-csharp.about-csharp-templates#where-the-file-goes).

> [!IMPORTANT]
> Resolve other templates' types inside `OnBuild` (or later), not directly in the constructor. Templates are created one by one, so the one you're looking for may not exist yet when your constructor runs.

By default `GetTypeName` throws when no template is found. To handle a missing template, use `TryGetTypeName`, or pass `TemplateDiscoveryOptions.DoNotThrow` and check for `null`:

```csharp
if (TryGetTypeName("Domain.Entity", Model, out var entityType))
{
    // ...
}
```

## Use library types

`UseType` takes a fully qualified name, adds the `using` and returns the short name. It also handles generic arguments:

```csharp
@class.WithBaseType(UseType("Microsoft.Extensions.Hosting.BackgroundService"));
ctor.AddParameter(UseType("Microsoft.Extensions.Logging.ILogger<CorrelationIdMiddleware>"), "logger");
```

The `using` is added only when `UseType` runs, so call it only on the code path that writes the type.

Most library types also need their NuGet package. See [](xref:module-building.templates-csharp.about-csharp-templates).

## Collection formats

In C# templates, collections resolve as `IEnumerable<T>` by default. Change the format with a string where `{0}` is the element type:

| Scope                              | Code                                                                |
|------------------------------------|---------------------------------------------------------------------|
| Every `GetTypeName` in the template | `SetDefaultTypeCollectionFormat("List<{0}>");` in the constructor   |
| Types found through one type source | `AddTypeSource(TemplateId, "List<{0}>");`                           |
| One call                            | `GetTypeName(property.TypeReference, "List<{0}>")`                   |
| One call, ignoring the collection   | `GetTypeName(property.TypeReference, "{0}")`                         |

## Inspect a resolved type

`GetTypeInfo(typeReference)` returns the resolved type without writing it, so you can check it first:

```csharp
var typeInfo = GetTypeInfo(property.TypeReference);
if (typeInfo.IsCollection)
{
    // initialize the collection
}

var typeName = UseType(typeInfo);
```

`GetTypeName` is `GetTypeInfo` followed by `UseType`, so the `using` directives and dependencies are only added once you call `UseType`.

## Related

- [](xref:module-building.templates-csharp.csharp-file-builder-system) - build C# files with the File Builder.
- [](xref:module-building.templates-csharp.about-csharp-templates) - template types, roles and output locations.
