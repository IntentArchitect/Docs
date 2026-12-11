---
uid: module-building.designer-extensions.about-designer-extensions
description: "What a designer extension is: designer settings in a module that add element types, associations, context menu options, scripts and more to a designer another module owns, without copying it. Covers what an extension can add, how to add one, and how to see which extensions a designer has."
---
# Designer extensions

A **designer extension** adds to a [designer](xref:application-development.modelling.about-designers) that another module owns, such as the **Domain** or **Services** designer. It can add new kinds of elements, new associations, new context menu options and behaviour to existing elements. The designer itself stays as it is: when its module is updated, your additions carry on working on top of the new version.

Your agent adds one when your pattern needs something the designers don't have yet. To build one, follow [](xref:how-to.add-your-own-concepts-to-the-designers).

## What an extension can add

A designer extension is a **Designer Setting** with its **Extend Designers** property set to the designers it extends. Under it, you can add:

| Add a             | To                                                                                                                                   |
|-------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| **Element Type**     | Add a new kind of element, such as a Scheduled Job. You choose its icon, the types it can be typed as, and the elements it can contain. |
| **Element Extension** | Change an element type the designer already has: add context menu options, child elements, mappings, or scripts that run on events such as creation. |
| **Package Extension** | Change the designer's package in the same ways, such as adding a **New Scheduled Job** option to its context menu.                   |
| **Association Type** | Add a new kind of association between elements.                                                                                    |
| **Association Extension** | Change an association the designer already has.                                                                                |
| **Script**           | Add a [designer script](xref:module-building.designers.designer-scripting) that context menu options and events can run.         |

To let developers configure the new elements, add a [stereotype definition](xref:module-building.stereotypes.about-stereotype-definitions) that targets them. To generate files from them, add a [C# template](xref:module-building.templates-csharp.about-csharp-templates) or [file template](xref:module-building.templates-general.file-templates) with the new element type as its **Model Type**.

## Add one

1. In the **Module Builder**, right-click the package and select **Add Designers Folder**, if it doesn't have one.
2. Right-click the `designers` folder, select **New Designer Setting**, and name it after what it adds, such as `Services Scheduled Jobs`.
3. Set its **Extend Designers** property to the designer you're extending.
4. Right-click the designer setting, and add element types and extensions from its context menu.

![The Module Builder filtered to Scheduled Job: the Scheduled Job element type in the Services designer extension, the New Scheduled Job context menu options on folders and the package, the ScheduledJob template and the Scheduled Job Settings stereotype](images/scheduled-job-in-module-builder.png)
_A designer extension that adds a Scheduled Job element to the Services designer, with a context menu option on folders and on the package._

The designer your extension targets must be available to the Module Builder. Install the module that owns it into your Module Builder application, **metadata only**. See [Use another module in yours](xref:module-building.module-distribution#use-another-module-in-yours).

When an application installs your module, the designer offers your additions next to its own:

![The Services designer's context menu on the Customers folder, with New Scheduled Job listed under New Folder](images/new-scheduled-job-menu.png)

## See which extensions a designer has

To see the extensions applied to a designer, open the designer in an application and select the settings (gear) icon at the end of its toolbar:

![The Services designer toolbar, with the settings icon highlighted](images/designer-settings-icon.png)

Under **Installed Types**, the **Designer Configuration** dialog lists the designer's own settings and every extension applied to it, with the module each comes from:

![The Designer Configuration dialog for the Services designer, with the Services Scheduled Jobs extension from Acme.Modules highlighted](images/designer-settings-dialogue.png)

## Related

- [](xref:how-to.add-your-own-concepts-to-the-designers) - extend a designer with your agent.
- [](xref:module-building.designers.designer-modelling) - every setting an element type, association or menu option has.
- [](xref:module-building.designers.designer-scripting) - write scripts that run in a designer.
