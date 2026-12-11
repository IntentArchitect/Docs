---
uid: module-building.get-started.generate-code-from-your-models
description: "Tutorial: build a module that reads what people model in a designer and generates one file per element. Generates a test data builder for every Domain entity, then shows it update when the model changes."
---

# Tutorial: Generate code from your models

In [the first tutorial](xref:module-building.get-started.build-your-first-module-with-ai), the module generated the same files in every application. Most modules do more: they read what people model in a designer and generate code for each element.

In this tutorial, you build a module that generates a **test data builder** for every entity in the Domain designer. Add an entity or an attribute, and the builders follow.

You will:

1. Ask your agent for a template that works from the Domain designer.
2. Check how the template is tied to the model.
3. Change the model yourself, and see the builder update.

It takes about 15 minutes.

## Before you begin

You need the solution from [](xref:module-building.get-started.set-up-for-ai-module-building), and some entities in `Acme.Api`'s Domain designer. If it's empty, ask your agent:

```text
Model a small ordering domain in Acme.Api's Domain designer: a Customer with a Name and an Email, and an Order with an OrderDate and a Total that belongs to one Customer. Then run the Software Factory and make sure Acme.Api builds.
```

## Ask for the template

Say what to generate, what to generate it from, and where it goes:

```text
Our unit tests need test data. Add a template to Acme.Modules that generates a test data builder for every entity in the Domain designer, in the unit tests project. Each builder should have sensible default values, a With method for each attribute, and a Build method. Install it into Acme.Api and show me what it generates.
```

![The AI Assistant with the test data builder request typed in](images/ask-agent-for-test-data-builders.png)
_"For every entity in the Domain designer" tells the agent to generate one file per element._

The agent follows the same loop as before, and takes about 10 minutes. When it's done, the unit tests project has a `CustomerBuilder` and an `OrderBuilder`:

```csharp
var customer = new CustomerBuilder()
    .WithName("Ada")
    .Build();
```

The agent may ask you to confirm choices it made along the way. For example, it asked whether builders should also set associations such as `Order.Customer`, or only attributes.

## Check how the template reads the model

Open the **Module Builder** designer in `Acme.Modules` and select the new `TestDataBuilder` template.

![The Module Builder designer with the TestDataBuilder template selected, showing it is a File Per Model template over the Domain designer's Class elements](images/file-per-model-template.png)
_A **File Per Model** template runs once for each element of its **Model Type**._

Compare it with the templates from the first tutorial:

| Setting | Correlation ID templates | `TestDataBuilder` |
|---------|--------------------------|-------------------|
| **Type** | **Single File**: one file per application. | **File Per Model**: one file per element. |
| **Designer** | None | **Domain** |
| **Model Type** | None | **Class**, which is what an entity is in the Domain designer. |

In code, the template gets each entity as its `Model`. It names the class after it, and loops over its attributes to add a field and a `With` method for each:

```csharp
CSharpFile = new CSharpFile(this.GetNamespace(), this.GetFolderPath())
    .AddClass($"{Model.Name}Builder");
// ...
foreach (var attribute in GetAllAttributes(Model))
{
    // a field with a default value, and a With<Attribute> method
}
```

It also skips abstract entities. A template can decide, element by element, whether to generate anything:

```csharp
public override bool CanRunTemplate() => !Model.IsAbstract && base.CanRunTemplate();
```

## Change the model and watch the builder follow

This is the part that needs no agent. In `Acme.Api`, open the **Domain** designer and add an attribute to `Customer`: for example, `Phone` of type `string`. Save, then run the Software Factory on `Acme.Api`.

![The Software Factory changes for Acme.Api after adding Phone to Customer, with CustomerBuilder.cs among them](images/model-change-regenerates-builder.png)
_One attribute in the designer updates the entity, its database configuration, and its builder._

`CustomerBuilder.cs` is in the changes, next to the files other modules generate for `Customer`. Apply them, and the builder has the new attribute:

```csharp
private string _phone = "Phone";

public CustomerBuilder WithPhone(string value)
{
    _phone = value;
    return this;
}
```

Nobody touched the module, and nobody wrote the builder. The model changed, so the code did too.

## What you learned

- **File Per Model templates generate from what people design.** Pick the designer and the element type; the template runs once for each element.
- **A template reads its model in code.** Names, attributes and settings on the element shape the file it produces.
- **Templates can opt out per element.** `CanRunTemplate` skips elements that shouldn't produce a file.
- **The model drives the code.** After the module is built, changing the model is enough to keep the code in step.

## Next steps

- [](xref:module-building.get-started.generate-agent-skills-from-a-module) - have the module generate a skill that tells agents how to use what it generated.
