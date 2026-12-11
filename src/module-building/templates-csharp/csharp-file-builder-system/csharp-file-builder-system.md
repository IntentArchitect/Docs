---
uid: module-building.templates-csharp.csharp-file-builder-system
description: "How the C# File Builder describes a C# file as classes, methods and statements: the CSharpFile object, building types and members, statements, using directives, metadata, and the OnBuild and AfterBuild callbacks that let other templates and factory extensions change a file before it is written."
---
# C# File Builder

The **C# File Builder** builds a C# file as a structure of classes, methods and statements, rather than as text. Your template describes the file in C# code. Other templates and [factory extensions](xref:module-building.factory-extensions) can then find and change that structure before the file is written.

This page covers the builder API. For how to add a template and what the Software Factory generates for it, see [](xref:module-building.templates-csharp.about-csharp-templates).

## The template

A **C# template** uses the File Builder when its **Templating Method** is **C# File Builder**. This is the default.

![The Templating Method list with C# File Builder selected](images/template-method-selection.png)

The template class implements `ICSharpFileBuilderTemplate`, which exposes the file as `CSharpFile`. The constructor builds the file, and `TransformText` writes it out:

```csharp
public partial class ScheduledJobTemplate : CSharpTemplateBase<ScheduledJobModel>, ICSharpFileBuilderTemplate
{
    public const string TemplateId = "Acme.Modules.ScheduledJob";

    public ScheduledJobTemplate(IOutputTarget outputTarget, ScheduledJobModel model) : base(TemplateId, outputTarget, model)
    {
        CSharpFile = new CSharpFile(this.GetNamespace(), this.GetFolderPath())
            .AddClass($"{Model.Name}", @class =>
            {
                // Build the class here.
            });
    }

    [IntentManaged(Mode.Fully)]
    public CSharpFile CSharpFile { get; }

    [IntentManaged(Mode.Fully)]
    protected override CSharpFileConfig DefineFileConfig() => CSharpFile.GetConfig();

    [IntentManaged(Mode.Fully)]
    public override string TransformText() => CSharpFile.ToString();
}
```

## The CSharpFile object

`CSharpFile` is the root. It represents one `.cs` file, and holds the types in it. Create it with the namespace and the relative folder the file goes in. `this.GetNamespace()` and `this.GetFolderPath()` work both out from where the file is written.

| Method | Adds |
|--------|------|
| `AddClass(name, configure)` | A class. |
| `AddInterface(name, configure)` | An interface. |
| `AddRecord(name, configure)` | A record. |
| `AddEnum(name, configure)` | An enum. |
| `AddUsing(namespace)` | A `using` directive. |

Every `Add...` method takes a lambda that configures what it adds, and returns its parent, so calls chain.

## Classes

Set a base type and the interfaces a class implements. `UseType` adds the `using` for a type, and returns the name to write. See [](#using-directives-and-types).

```csharp
.AddClass($"{Model.Name}", @class =>
{
    @class.WithBaseType(UseType("Microsoft.Extensions.Hosting.BackgroundService"));
    @class.ImplementsInterface(UseType("System.IDisposable"));
})
```

Add generic parameters with `AddGenericParameter`, and constraints with `AddGenericTypeConstraint`. `AddGenericParameter` has an overload that outputs the parameter, so you can refer to it:

```csharp
@class.AddGenericParameter("TEntity", out var entityType);
@class.AddGenericTypeConstraint("TEntity", constraint => constraint.AddType("class"));
```

### Accessibility and modifiers

Classes, methods and properties have fluent modifier methods: `Private()`, `Protected()`, `Internal()`, `Static()`, `Abstract()`, `Sealed()`, `Partial()`, and, on methods and properties, `Virtual()` and `Override()`.

```csharp
@class.Static();
@class.AddMethod("void", "Validate", method => method.Protected().Virtual());
```

Add XML documentation with `WithComments`.

## Constructors

A constructor parameter can create the field or property that holds it. `IntroduceReadonlyField` adds a `private readonly` field and assigns it in the constructor. `IntroduceProperty` does the same with a property.

```csharp
@class.AddConstructor(ctor =>
{
    ctor.AddParameter($"{UseType("Microsoft.Extensions.Logging.ILogger")}<{Model.Name}>", "logger",
        param => param.IntroduceReadonlyField());
    ctor.AddParameter(UseType("System.Threading.CancellationToken"), "token",
        param => param.IntroduceProperty());
});
```

This generates:

```csharp
private readonly ILogger<DailyReport> _logger;

public DailyReport(ILogger<DailyReport> logger, CancellationToken token)
{
    _logger = logger;
    Token = token;
}

public CancellationToken Token { get; }
```

## Methods

`AddMethod` takes the return type, the name and a lambda. Add parameters with `AddParameter`, and a final `return` with `AddReturn`.

```csharp
@class.AddMethod("int", "Add", method =>
{
    method.AddParameter("int", "a");
    method.AddParameter("int", "b");
    method.AddReturn("a + b");
});
```

### Async methods

`Async()` adds the `async` keyword and wraps the return type in `Task`. Pass `true` to use `ValueTask` instead.

```csharp
@class.AddMethod(UseType("System.Threading.Tasks.Task"), "ExecuteAsync", method =>
{
    method.Protected().Override().Async();
    method.AddParameter(UseType("System.Threading.CancellationToken"), "stoppingToken");
});

@class.AddMethod("bool", "ExistsAsync", method => method.Async(true));
```

The second method returns `ValueTask<bool>`.

## Properties

```csharp
@class.AddProperty("string", "Name");                                   // public string Name { get; set; }
@class.AddProperty("DateTime", "CreatedAt", p => p.PrivateSetter());    // { get; private set; }
@class.AddProperty("bool", "IsActive", p => p.WithInitialValue("true")); // { get; set; } = true;
@class.AddProperty("int", "Count", p => p.WithoutSetter());             // { get; }

@class.AddProperty("string", "FullName", p =>
{
    p.WithoutSetter();
    p.Getter.WithExpressionImplementation("$\"{FirstName} {LastName}\"");  // => ...
});
```

Use `Getter.WithBodyImplementation(...)` for a getter with a block body.

## Attributes

Add attributes to classes, methods, properties and parameters with `AddAttribute`. Pass the full text, or a name and a lambda that adds arguments:

```csharp
@class.AddAttribute("[ApiController]");
@class.AddAttribute("Route", attr => attr.AddArgument("\"api/[controller]\""));
```

For code the developer owns, add `CSharpIntentManagedAttribute.IgnoreBody()` to a method. The Software Factory then writes the body once and never overwrites it. See [](xref:application-development.code-management.about-code-management).

## Statements

Add statements to a method, a constructor or any block with `AddStatement`. Control flow has its own methods, which take a lambda for the statements inside.

| Method | Writes |
|--------|--------|
| `AddStatement(text)` | A line of code. |
| `AddIfStatement(condition, ...)`, `AddElseIfStatement(condition, ...)`, `AddElseStatement(...)` | `if`, `else if` and `else`. |
| `AddWhileStatement(condition, ...)` | A `while` loop. |
| `AddForEachStatement(variable, collection, ...)` | A `foreach` loop. |
| `AddTryBlock(...)`, `AddCatchBlock(...)`, `AddFinallyBlock(...)` | `try`, `catch` and `finally`. |
| `AddUsingBlock(expression, ...)` | A `using` block. |
| `AddInvocationStatement(invocation, ...)` | A method call, with arguments you add. |
| `AddObjectInitializerBlock(expression, ...)` | An object initializer. |
| `AddReturn(expression)` | A `return`. |

Here is the loop from the Scheduled Job template, which runs a job on a timer and logs any failure:

```csharp
method.AddWhileStatement("await timer.WaitForNextTickAsync(stoppingToken)", @while =>
{
    @while.AddTryBlock(@try => @try.AddStatement("await RunAsync(stoppingToken);"));
    @while.AddCatchBlock(UseType("System.Exception"), "ex", @catch =>
    {
        @catch.AddIfStatement("stoppingToken.IsCancellationRequested", @if => @if.AddStatement("break;"));
        @catch.AddStatement("""_logger.LogError(ex, "Run failed.");""");
    });
});
```

It generates:

```csharp
while (await timer.WaitForNextTickAsync(stoppingToken))
{
    try
    {
        await RunAsync(stoppingToken);
    }
    catch (Exception ex)
    {
        if (stoppingToken.IsCancellationRequested)
        {
            break;
        }

        _logger.LogError(ex, "Run failed.");
    }
}
```

Call `SeparatedFromPrevious()` on a statement to put a blank line before it.

> [!TIP]
> Prefer the semantic methods to one long string. A string can't be found or changed by another template, and it loses the builder's indentation.

### Invocations and lambdas

`AddInvocationStatement` builds a call whose arguments you add. Use `CSharpLambdaBlock` for a lambda argument:

```csharp
method.AddInvocationStatement("services.Configure<AppSettings>", invocation =>
{
    invocation.AddArgument(new CSharpLambdaBlock("options"), lambda =>
    {
        lambda.AddStatement("options.EnableRetry = true;");
    });
});
```

```csharp
services.Configure<AppSettings>(options =>
{
    options.EnableRetry = true;
});
```

For a lambda with one expression, call `lambda.WithExpressionBody("...")`.

### Chained invocations

Start from a `CSharpStatement` and call `AddInvocation` for each link. `OnNewLine()` puts a link on its own line.

```csharp
method.AddStatement(new CSharpStatement("Items")
    .AddInvocation("Where", i => i.AddArgument(new CSharpLambdaBlock("x"), a => a.WithExpressionBody("x.IsActive")).OnNewLine())
    .AddInvocation("ToArray", i => i.OnNewLine()));
```

```csharp
Items
    .Where(x => x.IsActive)
    .ToArray();
```

## Using directives and types

Never write a type name as plain text. Resolve it through the template, and the file gets the `using` it needs.

- `UseType("Namespace.Type")` adds the `using` for a type by its full name, and returns the name to write in code.
- `GetTypeName(...)` resolves a type another template generates, or the type of a model element. See [](xref:module-building.templates-general.resolving-type-names).
- `file.AddUsing("Namespace")` adds a directive explicitly. You rarely need it.

```csharp
@class.AddProperty($"{UseType("System.Collections.Generic.IEnumerable")}<string>", "Items");
@class.AddProperty(GetTypeName(attribute.TypeReference), attribute.Name.ToPascalCase());
```

## Metadata

Give an element metadata when you build it, so that something else can find it later. `AddMetadata` stores a value under a key, and `TryGetMetadata` reads it back:

```csharp
@class.AddMethod("Task", operation.Name, method =>
{
    method.AddMetadata("model", operation);
});
```

```csharp
if (method.TryGetMetadata<OperationModel>("model", out var operation))
{
    // This method was built from an operation.
}
```

Also available: `HasMetadata(key)` and `GetMetadata<T>(key)`.

The builder can link an element to a design model for you. `AddMethod` and `AddProperty` have overloads that take the model instead of a name, and register the element as the one that represents it. Look it up later with `TryGetReferenceForModel`.

A factory extension relies on this. It can pick out the methods that came from operations, and skip any helper another module added.

## OnBuild and AfterBuild

The template's constructor can only build the file. It can't read what other templates will contribute, because they don't exist yet. So changes that depend on other templates, or on other changes, are registered as callbacks on `CSharpFile`. The Software Factory runs them once every template exists, just before it writes the files.

```csharp
CSharpFile.OnBuild(file =>
{
    var @class = file.Classes.First();
    @class.AddProperty("DateTime", "CreatedAt");
}, order: 10);

CSharpFile.AfterBuild(file =>
{
    // Runs after every OnBuild callback has finished.
}, order: 10);
```

| | `OnBuild` | `AfterBuild` |
|---|-----------|--------------|
| Runs | While the file is built. | After every `OnBuild` callback has run. |
| Sees | Its own template's work. | Changes every module made in `OnBuild`. |
| Use it to | Add to the file. | Check or adjust what other modules added. |

Both take an `order`. Callbacks run lowest first, and the default is `0`. To run after another module's changes, give a higher number. The `AddClass` method takes a `priority` that does the same for the class's own configuration.

Prefer `OnBuild`. Use `AfterBuild` when you need to see attributes or members that other modules add during `OnBuild`.

> [!WARNING]
> Register callbacks on another template's file before it's built, such as in a factory extension's `OnAfterTemplateRegistrations`. Registering one after the file is built throws an exception.

## Change another template's file

A factory extension finds the other module's template, and registers a callback on its file. This one adds an interface and a property to every class generated for an entity:

```csharp
protected override void OnAfterTemplateRegistrations(IApplication application)
{
    var templates = application.FindTemplateInstances<ICSharpFileBuilderTemplate>("Domain.Entity");

    foreach (var template in templates)
    {
        template.CSharpFile.AfterBuild(file =>
        {
            var @class = file.Classes.FirstOrDefault();
            if (@class is null)
            {
                return;
            }

            @class.ImplementsInterface(template.UseType("MyApp.Core.IAuditable"));
            @class.AddProperty("DateTime", "CreatedAt");
        }, 500);
    }
}
```

Use `template.UseType` here, not the extension's own, so the `using` goes in the file you are changing. See [](xref:module-building.factory-extensions) for how to find templates, order extensions and depend on the module you change.

## T4 templates

A template that uses T4 or another text method still works, but nothing else can change what it generates. Use the File Builder for any template you want others to extend.

## Related

- [](xref:module-building.templates-csharp.about-csharp-templates) - add a C# template, and what the Software Factory generates for it.
- [](xref:module-building.factory-extensions) - find other templates and change their files.
- [](xref:module-building.templates-general.resolving-type-names) - refer to types from other templates.
- [](xref:module-building.debugging-modules) - step through a template and inspect the builder.
