---
uid: how-to.add-your-own-concepts-to-the-designers
description: "Add a setting or a menu option to a designer, so your team records what matters to them where they design. Ask your agent to add a Mark as Audited option to Domain classes, with a stereotype, audit attributes and a diagram that shows which classes are audited."
---

# Add your own concepts to the designers

When your team has a concept the designers don't show, such as which entities are audited, add it to the designer itself. Developers and agents then record it where they design, and everyone sees it on the diagram.

This guide asks an agent to add a **Mark as Audited** option to Domain classes through the `Acme.Modules` module, then uses it in the `Acme.Api` application.

## What you'll build

A **Mark as Audited** option, with its own icon, on the context menu of Domain classes. It applies an **Audited** stereotype and adds the `CreatedBy`, `CreatedDate`, `UpdatedBy` and `UpdatedDate` attributes. Audited classes carry the same icon on the diagram.

## What the module uses

| Building block | What it does here |
|----------------|-------------------|
| [Stereotype definitions](xref:module-building.stereotypes.about-stereotype-definitions) | The **Audited** stereotype that marks a class. |
| [Designer extensions](xref:module-building.designer-extensions.about-designer-extensions) | Add the menu option to classes in the Domain designer, and change how audited classes show. |
| [Designer scripting](xref:module-building.designers.designer-scripting) | The script the option runs to apply the stereotype and add the attributes. |

## Ask your agent to extend the Domain designer

In the AI Assistant, say what developers should be able to do, and what the option should change:

```text
Acme developers should be able to mark which entities are audited, right in the Domain designer. In Acme.Modules, add a Mark as Audited option to the context menu of classes in the Domain designer. It should apply an Audited stereotype to the class and add CreatedBy, CreatedDate, UpdatedBy and UpdatedDate attributes to it, and the diagram should show which classes are audited.
```

![The AI Assistant with the Mark as Audited request typed in](images/ask-agent-for-mark-as-audited.png)
_Say what developers should be able to do, and what the option changes._

The agent adds the **Audited** stereotype and the menu option to `Acme.Modules`, then builds the module. The option is a script that runs on the class you right-click, and it only shows on classes that aren't audited yet.

Give the option an icon that says what it does, so it stands out in the menu:

```text
In Acme.Modules, give the Mark as Audited option on Domain classes its own icon that says "audit", such as a clipboard with a check mark, instead of the default script icon. Reinstall the module in Acme.Api and check the icon shows on the option in the class context menu.
```

The agent draws the icon and sets it on the option:

![The Module Builder with the Mark as Audited option selected under the Class Extension, showing its script and icon](images/mark-as-audited-in-module-builder.png)
_**Mark as Audited** sits in the context menu of the Class extension. Its **Script** does the work, and its **Icon** shows in the menu._

## Try it in your application

Ask the agent to install the new version and use the option:

```text
Now try it in Acme.Api. Install the new Acme.Modules version, mark Customer as audited, run the Software Factory and build Acme.Api. Then show me the Customer entity.
```

The agent marks `Customer` the way a developer would, and shows the generated entity with its four audit properties. Developers right-click a class and select **Mark as Audited**:

![The context menu of the Product class on the Domain diagram, with Mark as Audited and its clipboard icon highlighted](images/mark-as-audited-menu.png)
_The option sits with the other class options, with its own icon._

## Check the diagram

If the diagram doesn't show marked classes the way you want, tell the agent what you see. This run took a follow-up:

```text
I reopened the Domain designer. The model tree now shows [Audited] above Customer and Order, but the class shapes on the Default Diagram still look the same as Product's. Make audited classes stand out on the diagram itself, for example with the stereotype's icon shown on the class. Reinstall in Acme.Api and check the diagram with a designer query of what's shown.
```

The agent marked audited classes with a pencil and the word "audited". To match the menu option instead, ask for its icon:

```text
In Acme.Modules, audited classes on the Domain diagram show a pencil and the word "audited" next to their name, and the Audited stereotype shows a history icon. Replace both with the same clipboard-with-check icon the Mark as Audited option uses: show that icon on audited classes, on the diagram and in the model tree, and drop the pencil and the "audited" text. Reinstall the module in Acme.Api and check the Domain designer with a designer query.
```

Audited classes now carry the clipboard icon, on the diagram and in the model tree:

![The Default Diagram with the clipboard icon on Customer and Order, and none on Product](images/audited-classes-on-diagram.png)
_`Customer` and `Order` are audited. `Product` isn't._

## Check the result

- Right-clicking a class in the Domain designer shows **Mark as Audited**, with its icon.
- `Customer` and `Order` have the **Audited** stereotype and the four audit attributes.
- The diagram and the model tree show the clipboard icon on `Customer` and `Order`, and `Product` stays as it was.
- The generated `Customer` and `Order` entities have the audit properties, and `Acme.Api` builds.

## Related

- [](xref:module-building.designer-extensions.about-designer-extensions) - extend an existing designer.
- [](xref:module-building.stereotypes.about-stereotype-definitions) - add properties to elements.
- [](xref:module-building.designers.designer-scripting) - automate modelling with scripts.
