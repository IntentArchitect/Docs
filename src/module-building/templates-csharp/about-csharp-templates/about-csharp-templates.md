---
uid: module-building.templates-csharp.about-csharp-templates
description: "What a C# template is: the three registration types (Single File, File Per Model, Custom), the files the Module Builder generates for each template, where output goes, and what the template takes care of for you: namespaces, using directives, NuGet packages, DI registrations and code management."
---
# C# templates

A **C# template** generates `.cs` files. It reads the design, such as a command, an entity or a Scheduled Job, and builds a C# file from it. When the design changes, the Software Factory runs the template again and updates the file. It leaves alone the code developers wrote by hand.

Your agent adds a template whenever a module needs to generate a file. To build one, follow [](xref:how-to.generate-a-standard-pattern).

> [!NOTE]
> **Templates are not limited to C# output.** While a module itself is written in C#, templates can emit TypeScript, Java, Kotlin, Dart, HTML, SQL, Razor, JSON, YAML, Markdown, any custom text or binary format, or static files. See [](xref:module-building.templates-general.file-templates).

## Add one

In the **Module Builder**, right-click the package or a folder and select **New C# Template**. This option comes from the `Intent.ModuleBuilder.CSharp` module, which a new C# module already has installed.

![The context menu of a module package in the Module Builder, with New C# Template highlighted](images/new-csharp-template-option.png)

Choose how the template runs with its **Type**. For the per-model types, choose the **Designer** and the **Model Type** of the elements it runs for:

![The ScheduledJob template selected, with Type File Per Model, Templating Method C# File Builder, Designer Services and Model Type Scheduled Job](images/template-settings.png)

## Template types

The type decides how many files the template produces.

| Type               | Produces                                                                                                        | Example                                                                  |
|--------------------|-----------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------|
| **File Per Model** | One file for each element of the **Model Type**.                                                                | A handler for every command; a hosted service for every Scheduled Job.   |
| **Single File**    | One file for the application. With a **Model Type**, the template gets every element of that type, as a list.  | `Program.cs`; a class that registers every service.                      |
| **Custom**         | Whatever you register.                                                                                          | Rarely needed, such as one file per element that matches a special rule. |

## Template methods

The **Templating Method** decides how the template writes its file. Use the **C# File Builder**, the default. It builds the file as a structure of classes, methods and statements. Other templates and [factory extensions](xref:module-building.factory-extensions) can change that structure before the file is written.

![The Templating Method list: C# File Builder, Custom, String Interpolation and T4 Template](images/template-methods.png)

The other methods, such as T4, write the file as text. They still work, but nothing else can change their output.

## The generated files

When you run the Software Factory on the module, it generates two files for each template.

### The template

`<Name>TemplatePartial.cs` builds the file. The Software Factory creates its constructor once, and then leaves the body to you. With the File Builder, the constructor creates a `CSharpFile` and builds the class on it:

```csharp
public partial class ScheduledJobTemplate : CSharpTemplateBase<ScheduledJobModel>, ICSharpFileBuilderTemplate
{
    public const string TemplateId = "Acme.Modules.ScheduledJob";

    [IntentManaged(Mode.Fully, Body = Mode.Ignore)]
    public ScheduledJobTemplate(IOutputTarget outputTarget, ScheduledJobModel model) : base(TemplateId, outputTarget, model)
    {
        AddNugetDependency(NugetPackages.MicrosoftExtensionsHostingAbstractions(OutputTarget));

        CSharpFile = new CSharpFile(this.GetNamespace(), this.GetFolderPath())
            .AddClass($"{Model.Name}", @class =>
            {
                @class.WithBaseType(UseType("Microsoft.Extensions.Hosting.BackgroundService"));
                // Constructors, methods, statements...
            });
    }

    [IntentManaged(Mode.Fully)]
    public CSharpFile CSharpFile { get; }

    [IntentManaged(Mode.Fully)]
    protected override CSharpFileConfig DefineFileConfig()
    {
        return CSharpFile.GetConfig();
    }

    [IntentManaged(Mode.Fully)]
    public override string TransformText()
    {
        return CSharpFile.ToString();
    }
}
```

`Model` is the element the file is for. Use it, and the stereotypes applied to it, to decide what to build. See [](xref:module-building.templates-csharp.csharp-file-builder-system) for everything the File Builder can build.

### The registration

`<Name>TemplateRegistration.cs` decides how many files there are, by creating one instance of the template for each file. A File Per Model registration finds the elements of its **Model Type**:

```csharp
public class ScheduledJobTemplateRegistration : FilePerModelTemplateRegistration<ScheduledJobModel>
{
    // ...
    [IntentManaged(Mode.Merge, Body = Mode.Ignore, Signature = Mode.Fully)]
    public override IEnumerable<ScheduledJobModel> GetModels(IApplication application)
    {
        return _metadataManager.Services(application).GetScheduledJobModels();
    }
}
```

To generate files for only some elements, such as those with a stereotype applied, filter them in `GetModels`.

## Where the file goes

Two things decide where a file is written:

1. **The template's output.** In an application, each template has a **Template Output** in the **Visual Studio** designer, under the project its files go into. When a module is installed, its outputs are placed for you. Developers can drag them to another project or folder.
2. **The template's folder.** `this.GetFolderPath()` mirrors the folders the element sits in, in its designer. To put the files in a fixed folder instead, pass a relative path, such as `"Jobs"`.

The namespace follows the folder: `this.GetNamespace()` works it out from the project and folder the file is written to.

## What the template takes care of

### Types and using directives

Refer to types through the template, never as plain text. The template then adds the `using` directives the file needs:

- `UseType("Microsoft.Extensions.Hosting.BackgroundService")` for a type by its full name.
- `GetTypeName(...)` for a type another template generates, such as the class for an entity, and for the types of attributes and parameters in the design. See [](xref:module-building.templates-general.resolving-type-names).

### NuGet packages

Add a package to the project the template generates into with `AddNugetDependency`, in the template's constructor:

```csharp
AddNugetDependency(NugetPackages.MicrosoftExtensionsHostingAbstractions(OutputTarget));
```

Model the packages in the Module Builder. The Software Factory generates a `NugetPackages` class with a method per package, which picks the version that suits the project's target framework. Applications that install your module get the package added for them, and a newer version they already have is never downgraded.

### Registering with dependency injection

Don't write `services.Add...` lines yourself. Publish a `ContainerRegistrationRequest` from `AfterTemplateRegistration`, and whichever module owns the application's DI setup adds the registration:

```csharp
public override void AfterTemplateRegistration()
{
    base.AfterTemplateRegistration();
    ExecutionContext.EventDispatcher.Publish(
        ContainerRegistrationRequest
            .ToRegister(this)
            .ForInterface("Microsoft.Extensions.Hosting.IHostedService")
            .ForConcern("Infrastructure")
            .WithSingletonLifeTime()
            .HasDependency(this));
}
```

### Code developers own

The Software Factory overwrites what a template generates, except where [code management](xref:application-development.code-management.about-code-management) says otherwise. To generate a method once and leave its body to developers, add `CSharpIntentManagedAttribute.IgnoreBody()` to it:

```csharp
@class.AddMethod(UseType("System.Threading.Tasks.Task"), "RunAsync", method =>
{
    method.Private().Async();
    method.AddAttribute(CSharpIntentManagedAttribute.IgnoreBody());
    method.AddStatement("throw new NotImplementedException();");
});
```

Developers can also add `[IntentManaged(Mode.Ignore)]` to anything in a generated file, and the Software Factory leaves it alone.

## Related

- [](xref:module-building.templates-csharp.csharp-file-builder-system) - build classes, methods and statements, and change other templates' files.
- [](xref:module-building.templates-general.resolving-type-names) - refer to types from other templates.
- [](xref:how-to.generate-a-standard-pattern) - build templates with your agent.
