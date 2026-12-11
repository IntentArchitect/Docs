---
uid: module-building.stereotypes.about-stereotype-definitions
description: "What a stereotype definition is: a set of properties a module adds to elements in a designer, so developers can opt elements in or configure them. Covers how templates read stereotypes, target and apply modes, and every property and control type."
---
# Stereotype definitions

A **stereotype** is a named set of properties applied to an element in a designer, such as **Detailed Logging** on a command or **Scheduled Job Settings** on a job. A **stereotype definition** is what your module adds to make one available: its name, which elements it can be applied to, and its properties.

Stereotypes are how developers tell your module what they want for each element, without changing the designer. Use one to:

- **let developers opt in.** Generate code only for the elements that have the stereotype.
- **configure an element.** Read the stereotype's properties to decide what to generate, such as a job's interval. See [](xref:how-to.add-your-own-concepts-to-the-designers).

![The Services designer with CreateCustomerCommand selected, and the Detailed Logging stereotype with Log Request Body ticked in its properties](images/command-with-detailed-logging.png)
_A stereotype applied to a command, as developers see it in the properties panel._

## Add one

In the **Module Builder**, right-click the package or a folder and select **New Stereotype-Definition**. Set its **Target Mode** and **Targets** to the elements it can be applied to, and its **Apply Mode** to how it gets there. Then right-click it and add a property for each value developers set.

The designer that owns the target elements must be available to the Module Builder. Install the module that owns it into your Module Builder application, **metadata only**. See [Use another module in yours](xref:module-building.module-distribution#use-another-module-in-yours).

In an application, developers apply a stereotype by selecting the element and pressing <kbd>F3</kbd> (**Apply Stereotype**), unless its apply mode applies it for them.

## Read it in a template

When you run the Software Factory on the module, it generates extension methods for each element type a stereotype targets. For a **Detailed Logging** stereotype on commands, with a **Log Request Body** checkbox:

```csharp
// Is it applied?
if (!Model.HasDetailedLogging())
{
    return;
}

// Read a property.
var logRequestBody = Model.GetDetailedLogging().LogRequestBody();
```

Each property becomes a method named after it, typed by its control type: a checkbox returns `bool`, a number returns `int?`, and a text box returns `string`. Use `TryGetDetailedLogging(out var stereotype)` to check and read in one step.

## Stereotype definition settings

![The Export Settings stereotype definition selected in the Module Builder, with its settings in the properties panel](images/stereotype-definition-base-properties.png)
_A stereotype definition's settings in the Module Builder._

| Setting                | Meaning |
|------------------------|---------|
| Name                   | The stereotype's name, as developers see it. Template methods are named after it. |
| Hint                   | Markdown shown below the stereotype's name in the properties panel. Use it to say what the stereotype does. |
| Target Mode            | Which elements it can be applied to: **All elements**, **Elements of Type** (the **Target Types**), **Elements that Reference** (attributes, parameters and association ends whose type is one of the **Target Reference Types**), or **Filter by Function** (elements for which **Target Filter Function** returns `true`). |
| Target Types           | The element types it can be applied to. |
| Is Trait               | Makes the stereotype a trait: an association or reference that targets the trait can target any element that has it, whatever its type. **Trait Storage Mode** sets whether it's stored on the elements or on the package. |
| Apply Mode             | **Manually**: developers apply it themselves. **On element created**: applied when a target element is created, and developers can remove it. **Always**: always applied and can't be removed, so every element of a type gets the same settings. |
| Icon                   | The stereotype's [icon](xref:application-development.user-interface.how-to-use-the-change-icon-dialogue). |
| Display Icon           | A JavaScript function that returns `true` to show the icon next to elements that have the stereotype, in the tree and on diagrams. |
| Display Text           | A JavaScript function that returns text to show next to those elements. For example: `` return `[${properties["Router Link"].value}]` ``. |
| Display as Text        | Adds the **Display Text** to the element's own text. |
| Display as Annotation  | Shows the **Display Text** as an annotation next to the element. |
| Order                  | Where the stereotype appears in the properties panel, lowest first. Stereotypes with the same order are sorted by name. |
| Allow Multiple Applies | Lets developers apply the stereotype to the same element more than once. |
| On Applied Script      | JavaScript that runs when the stereotype is applied to an element. |
| On Changed Script      | JavaScript that runs when one of its property values changes. |
| On Removed Script      | JavaScript that runs when it's removed from an element. |
| Validate Function      | JavaScript that returns an error message when the element is invalid, or nothing when it's valid. The error shows on the element like any other validation error. |

The scripts and functions run with the [designer scripting](xref:module-building.designers.designer-scripting) API, with the element and the stereotype's `properties` available.

## Property settings

Right-click the definition and select **New Property** for each value developers set. Property names must be unique within a stereotype definition.

![The File Name property of the Export Settings stereotype selected, with its settings in the properties panel](images/stereotype-definition-property-properties.png)
_A Text Box property's settings._

| Setting              | Meaning                                                                                       |
|----------------------|-----------------------------------------------------------------------------------------------|
| Name                 | The property's name, as developers see it. Spaces are allowed.                                |
| Control Type         | How the value is captured. See [Control types](#control-types).                               |
| Default Value        | The value the property starts with.                                                           |
| Placeholder          | A hint shown in the empty field.                                                              |
| Is Active Function   | JavaScript that returns `true` to show the property, or `false` to hide it. Shown by default. |
| Is Required Function | JavaScript that returns `true` when a value is required. Not required by default.             |

## Control types

This **Export Settings** stereotype has a property of most control types. Applied to an entity, developers see it like this:

![The Customer class in the Domain designer, with the Export Settings stereotype in its properties panel showing a text box, text area, number, checkbox, three selects, a JavaScript function and an icon](images/stereotype-applied-control-types.png)
_One property of most control types, as developers see them._

| Control Type        | Captures |
|---------------------|----------|
| Text Box            | A single line of text. |
| Text Area           | Several lines of text. |
| Number              | A whole number. |
| Decimal             | A number with decimals. |
| Checkbox            | `true` or `false`. |
| Select              | One value from a list. See [Select options](#select-options). |
| Multi-select        | Several values from a list, from the same sources as **Select**. |
| Javascript Function | A script, written in the built-in editor. See [JavaScript functions](#javascript-functions). |
| Icon                | An icon, chosen the same way as the stereotype's own **Icon**. |
| Item List           | A list of rows. Set **Item Type** to another stereotype definition: its properties are each row's fields. |

### Select options

**Option Source** sets where a select or multi-select gets its list.

**Options** are values you list in the **Options** setting. Here, **Format** offers CSV, JSON and Excel:

![The Format property with Control Type Select, Option Source Options and the values CSV, JSON and Excel](images/control-type-select-options-example-definition.png)

**Lookup Element** lists the elements of the types in **Lookup Types**. Here, **Related Entity** lists every class:

![The Related Entity property with Control Type Select, Option Source Lookup Element and Lookup Types Class](images/control-type-select-lookup-element-example-definition.png)

**Lookup Children** lists the children of the element that **Root Type Function** returns, filtered to **Lookup Types**. Use it with another property to choose in two steps. Here, **Status Enum** chooses an enum:

![The Status Enum property with Control Type Select, Option Source Lookup Element and Lookup Types Enum](images/control-type-select-child-element-example-definition-1.png)

Then **Status Value** lists that enum's literals:

![The Status Value property with Control Type Select, Option Source Lookup Children, a root function and Lookup Types Enum-Literal](images/control-type-select-child-element-example-definition-2.png)

```js
return properties['Status Enum'].value;
```

**Lookup Stereotypes** lists the stereotype definitions in the package.

### JavaScript functions

A **Javascript Function** property holds a script that your module or designer runs later. Set **Type Definitions** to the API the script runs against, so the editor offers completion for it, such as **Element Direct Api** for a script that runs on an element.

![The Row Filter property with Control Type Javascript Function, Type Definitions Element Direct Api and a default value of return true](images/control-type-function-definition.png)

## Related

- [](xref:how-to.enforce-your-architecture-rules) - offer developers only the choices you allow.
- [](xref:how-to.add-your-own-concepts-to-the-designers) - add a setting and a menu option to an existing designer.
- [](xref:module-building.templates-csharp.about-csharp-templates) - generate code from the elements a stereotype is applied to.
