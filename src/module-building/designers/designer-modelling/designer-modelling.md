---
uid: module-building.designers.designer-modelling
description: "Reference for the Module Builder's designer modelling: every element type under a Designers folder (designers, element types, associations, packages, extensions, context menus, events, visuals and mappings) and the settings each one has."
---
# Designer modelling

The **Module Builder** models [designers](xref:application-development.modelling.about-designers) and [designer extensions](xref:module-building.designer-extensions.about-designer-extensions). This page lists every element type you can model for them and the settings each one has.

For the idea behind designer extensions, see [](xref:module-building.designer-extensions.about-designer-extensions). To build one with your agent, follow [](xref:how-to.add-your-own-concepts-to-the-designers).

## Structure

Everything lives under a **Designers Folder**, which sits in a Module Builder package.

![The designers folder in the Acme.Modules package, holding a Workflows designer and several Designer Settings](images/designers-folder.png)

| Element | What it is |
|---------|------------|
| **Designers Folder** | Holds all designers and designer settings in the package. A package has at most one, and its name is always `designers`. Add it with **Add Designers Folder** if the package doesn't have one. |
| **Designer** | A new designer tab that Intent Architect shows when the module is installed. Contains **Designer References**. |
| **Designer Settings** | Describes the element types, associations, packages and more that a designer has or that an extension adds to one. |

The examples on this page model a small **Workflows** designer: a **Workflows** designer that references its **Workflows Settings**, alongside designer settings that extend existing designers.

![The Workflows designer, with its Designer Reference to Workflows Settings, and the Workflows Settings with a Workflow element type, a Transition association type and a Workflows Package](images/designer-settings.png)

A **Designer Settings** element can contain the following:

| Child | What it is for |
|-------|----------------|
| **Element Type** | A new kind of element. See [Element Settings](#element-settings). |
| **Element Extension** | Changes to an element type that already exists. See [Element Extension](#element-extension). |
| **Association Type** | A new kind of association between elements. See [Association Settings](#association-settings). |
| **Association Extension** | Changes to an association that already exists. See [Association Extension](#association-extension). |
| **Package Type** | The package a designer stores its elements in. See [Package Settings](#package-settings). |
| **Package Extension** | Changes to a package that already exists. See [Package Extension](#package-extension). |
| **Core Type** | Has the same [**Settings**](#settings) stereotype as an element type. |
| **Script Type** | A [designer script](xref:module-building.designers.designer-scripting) that menu options and events can run. See [Script](#script). |
| **Mapping Settings** | Advanced mappings between two sets of mappable elements. See [Advanced mappings](#advanced-mappings). |
| **Mappable Elements Package** | Describes elements that can take part in advanced mappings. See [Advanced mappings](#advanced-mappings). |
| **Mappable Elements Package Extension** | Extends a mappable elements package that already exists. |
| **Suggestions** | Suggestions the designer offers. See [Suggestions](#suggestions). |
| **Designer Reference** | A reference to another designer. |

## Rules

Designers, designer settings, element types and extensions, association types and extensions, and package types and extensions each have an **AI Settings** stereotype with a **Rules** setting. Write there, in plain language, the rules an AI agent must follow when it designs with that concept, such as naming conventions or what an element must contain. Agents in Intent Architect read a designer's rules before they change its design.

## Designer

A **Designer** element creates a new designer tab. It has these settings under **Designer Config** and **Output Configuration**.

| Setting | What it does |
|---------|--------------|
| **Icon** | The icon shown for the designer. |
| **Display Order** | A number that decides the order of this designer among the installed designers. |

### Output Configuration

Set **Output Configuration** only on a designer that decides where generated files go, like the Visual Studio and Folder Structure designers. It makes the designer a target for template outputs: when an application installs a module, Intent Architect adds an element for each of the module's templates to this designer, and the Software Factory writes that template's files to where the element is placed.

Each setting names the element type the designer uses for that purpose:

| Setting | What it does |
|---------|--------------|
| **Package Type** | The packages that template outputs are added to. If the designer has none of this type, every package is used. |
| **Role Type** | The element that marks where files of a role go. A template output is placed under each element whose name matches the template's `role` in the [module manifest](xref:module-building.module-manifest#templates). Defaults to the element type named `Role`. |
| **Template Output Type** | The element added for each template. Defaults to the element type named `Template Output`. |
| **Folder Type** | The folders created under a role for the template's `location`, such as `ScheduledJobs`. Defaults to the element type named `Folder`. |

A template with no role gets no template output.

## Designer Settings

| Setting | What it does |
|---------|--------------|
| **Is Reference** | Used internally by the Module Builder. |
| **Extend Designers** | Optional. The designers this element extends. Set it when you are extending existing designers instead of creating your own. |

## Element Settings

An **Element Type** (called **Element Settings** in the model) describes a kind of element a designer offers. Element types can contain other element types, so an element can have child elements. An element type can only be created inside **Designer Settings** or another element type.

![The Workflows Settings with a Workflow element type that has a context menu, a Workflow Step child element type and diagram settings](images/element-settings.png)

In this example, `Workflow` has a child element type, `Workflow Step`, which has two children of its own, `Step Input` and `Step Output`. Its context menu lets users create them, so in the designer they appear nested under each workflow step.

![The Workflow Step element type, with a context menu of New Input, New Output and New Transition, the Step Input and Step Output child element types, a mapping and visual settings](images/element-settings-parent-children-example.png)

An element type can contain:

| Child | What it is for |
|-------|----------------|
| **Element Type** | A child element type. |
| **Element Extension** | An extension of an element type that already exists. |
| **Context Menu** | The options in the element's right-click menu. See [Context menus](#context-menus). |
| **Diagram Settings** | Makes the element open a diagram. See [Diagram settings](#diagram-settings). |
| **Mapping Settings** | Lets users map the element. See [Mapping projection settings](#mapping-projection-settings). |
| **Accepted Child Types** | The element types and traits the element accepts as children. |
| **Visual Settings** | How the element looks on a diagram. See [Visual settings](#visual-settings). |
| **Event Settings** | Scripts that run on events. See [Event settings](#event-settings). |

### Settings

| Setting | What it does |
|---------|--------------|
| **Save Mode** | How the element is saved to disk. See [Save Mode options](#save-mode-options). |
| **Icon** | The icon shown in the tree view. Also used when the element is collapsed. |
| **Expanded Icon** | The icon shown when the element is expanded. |
| **Icon Function** | A JavaScript function that returns the icon. The default icons are used if it returns `null`. |
| **Display Text Function** | A JavaScript function that returns the text displayed for the element. By default the element's name is displayed. |
| **Validate Function** | A JavaScript function that validates the element. |
| **Allow Rename** | Lets users rename the element. |
| **Name Must Be Unique** | Requires the element's name to be unique. Only available when **Allow Rename** is checked. |
| **Allow Abstract** | Lets users mark the element as abstract. |
| **Allow Static** | Lets users mark the element as static. |
| **Allow Set Value** | Gives the element a text field for a value. |
| **Allow Generic Types** | Lets the element have generic type parameters. |
| **Allow Sorting** | Lets child elements be sorted. |
| **Sort Children** | The order of child elements. See [Sort Children options](#sort-children-options). |
| **Allow Find in View** | Adds a **Find in View** context menu option to the element. |

### Save Mode options

| Option | What it does |
|--------|--------------|
| **Default** | Intent Architect chooses, based on where the element is in the hierarchy. An element that isn't a child of another element type gets its own file. |
| **Own File** | The element is saved in its own `.xml` file. |
| **As Child** | The element is saved inside its parent's `.xml` file. |

### Sort Children options

| Option | What it does |
|--------|--------------|
| **Manually** | Users order the children themselves. |
| **By type then manually** | Children are grouped by type, and users order them within each type. |
| **By type then name** | Children are ordered by type, then by name. |
| **By name** | Children are ordered by name. |

### Type Reference Settings

The **Type Reference Settings** stereotype lets users assign a type to the element. It is separate from an [association](#association-settings).

| Setting | What it does |
|---------|--------------|
| **Mode** | `Disabled` means no type reference. `Optional` lets users pick a type or leave it empty. `Required` makes users pick a type. |
| **Display Name** | The name of the type property in the designer. By default, `Type`. |
| **Hint** | Optional text that explains the type reference. Supports Markdown italic, bold and links. |
| **Target Types** | The element types users can select. |
| **Target Traits** | Selects stereotype traits, to limit the types users can select to those with them. |
| **Represents** | `Reference`, or `Inheritance`. Use `Reference` unless you know you need `Inheritance`. |
| **Default Type Id** | The id of an existing element to offer as the default type. |
| **Allow Nullable** | Shows the **Is Nullable** option. |
| **Allow Collection** | Shows the **Is Collection** option. |

## Element Extension

An **Element Extension** changes an element type that doesn't belong to your designer. Set its type to the element you are extending, after referencing the package that holds it. It can contain **Diagram Settings**, **Mapping Settings**, a **Context Menu**, **Element Extensions** and **Event Settings**, which work as they do for an [element type](#element-settings).

![The Services Folder Extension selected: an element extension of type Folder, whose context menu adds New Scheduled Job, with its settings in the properties panel](images/element-extension.png)

| Setting | What it does |
|---------|--------------|
| **Display Text Function** | A JavaScript function that returns the text displayed for the element. |
| **Validate Function** | A JavaScript function that validates the element. |

The **Type Reference Extension Settings** stereotype changes how the extended element's type reference behaves.

| Setting | What it does |
|---------|--------------|
| **Mode** | `Optional`, `Required` or `Inherit` the setting from the extended element. |
| **Display Name** | Overrides the name of the type property. |
| **Hint** | Optional text that explains the type reference. |
| **Target Types** | The element types users can select. |
| **Target Traits** | Selects stereotype traits to limit the types users can select. |
| **Default Type Id** | The id of an existing element to offer as the default type. |
| **Allow Collection** | `Inherit`, `Allow` or `Disallow` the **Is Collection** option. |
| **Allow Nullable** | `Inherit`, `Allow` or `Disallow` the **Is Nullable** option. |

## Association Settings

An **Association Type** adds a relationship users can draw between elements, such as an aggregation between two classes. It contains:

| Child | What it is for |
|-------|----------------|
| **Source End** | The end where the user starts the association. |
| **Target End** | The end where the user finishes the association. |
| **Visual Settings** | How the association is drawn. See [Association visual settings](#association-visual-settings). |
| **Event Settings** | Scripts that run on events. See [Event settings](#event-settings). |

![The Transition association type with its Transition Source End, Transition Target End and events](images/association-types.png)

![The Transition Source End selected, with Target Types set to Workflow Step and the end's other settings](images/association-type-source-target.png)

### Association end settings

The **Source End** and **Target End** have the same settings. They can each contain a **Context Menu**.

| Setting | What it does |
|---------|--------------|
| **Icon** | The icon for the association end. |
| **Target Types** | The element types the end can connect to. |
| **Target Traits** | Selects stereotype traits to limit what the end can connect to. |
| **Api Property Name** | The name of the property the Module Builder generates in the API code for the end. |
| **Display Text Function** | A JavaScript function that returns the text displayed for the end. It can return a string, or an array of `{ text, cssClass, targetId }` display components. |
| **Validate Function** | A JavaScript function that validates the end. |
| **Name Accessibility** | Whether users can set the end's name: `Optional`, `Required`, `Disabled` or `Hidden`. |
| **Default Name Function** | A JavaScript function that returns the end's default name. |
| **Name Must Be Unique** | Requires the end's name to be unique. |
| **Is Navigable Enabled** | Lets users set whether the end is navigable. |
| **Is Nullable Enabled** | Lets users set whether the end is nullable. |
| **Is Collection Enabled** | Lets users set whether the end is a collection. |
| **Is Navigable Default** | The default for navigable. |
| **Is Nullable Default** | The default for nullable. |
| **Is Collection Default** | The default for collection. |
| **Allow Set Value** | Gives the end a text field for a value. |
| **Allow Multiple** | Lets the association be created more than once. |
| **Allow Sorting** | Lets child elements be sorted. |
| **Sort Children** | The order of child elements, with the same options as [Sort Children](#sort-children-options). |

### Association visual settings

An **Association Visual Settings** element contains a **Source Visual** and a **Destination Visual**.

| Setting | What it does |
|---------|--------------|
| **Line Type** | `Elbow Connector` or `Curved`. |
| **Line Color** | A function that returns the line color. |
| **Line Width** | A function that returns the line width. |
| **Line Dash Array** | A function that returns the [stroke-dasharray](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-dasharray) value. |
| **Reverse Flow Direction** | Treats the association as running from target to source, instead of source to target, when it is added to a diagram. |
| **Hide Label** | Leaves out the label that sits halfway along the line. |

Each end's visual (the source and destination) has these settings.

| Stereotype | Settings |
|------------|----------|
| **Point Settings** | **Path** (an [SVG path](https://developer.mozilla.org/docs/Web/SVG/Tutorial/Paths)), **Line Color**, **Line Width**, **Line Dash Array** and **Fill Color**, each as a function. |
| **Navigable Indicator Settings** | The same settings as **Point Settings**, for the navigable indicator. |
| **Label Settings** | **Primary Label** and **Secondary Label**, each as a function. |

## Association Extension

An **Association Extension** changes an association type that doesn't belong to your designer. Set its type to the association you are extending, after referencing the package that holds it. It contains a **Source End** and a **Target End** extension, and **Event Settings**.

The ends have the **Association End Extension Settings** stereotype:

| Setting | What it does |
|---------|--------------|
| **Display Name** | Overrides the name of the type property. |
| **Hint** | Optional text that explains the type reference. |
| **Target Types** | The element types the end can connect to. |
| **Target Traits** | Selects stereotype traits to limit what the end can connect to. |
| **Default Type Id** | The id of an existing element to offer as the default type. |
| **Allow Navigable** | `Inherit`, `Allow` or `Disallow` the navigable option. |
| **Allow Nullable** | `Inherit`, `Allow` or `Disallow` the nullable option. |
| **Allow Collection** | `Inherit`, `Allow` or `Disallow` the collection option. |

## Package Settings

Every designer needs a package to store its elements and associations in. A **Package Type** (called **Package Settings** in the model) defines it. You need to give it a **Context Menu**, so that users can create elements in your designer.

![The Workflows Package type with a context menu that offers New Workflow](images/package-type.png)

A package type can contain a **Context Menu**, **Element Extensions** and **Event Settings**.

| Setting | What it does |
|---------|--------------|
| **Default Name Function** | A JavaScript function that returns the default name of a new package. |
| **Icon** | The icon for the package. |
| **Sorting** | The order of elements in the package: `Manually`, `By type, then manually`, `By type, then by name` or `By name`. |

## Package Extension

A **Package Extension** changes a package type that doesn't belong to your designer, for example to add a **Context Menu** option to it. It can contain a **Context Menu**, **Element Extensions** and **Event Settings**.

## Context menus

A **Context Menu** defines the options a user sees when they right-click an element, a package, a diagram or an association end. It is how users create the elements that sit inside others.

![The context menu of the Workflow Step element type, with element creation options for Step Input and Step Output and an association creation option for Transition](images/element-settings-context-menu.png)

A context menu can contain these option types:

| Option | What it does |
|--------|--------------|
| **Element Creation Option** | Lets users create an element of the chosen element type. |
| **Association Creation Option** | Lets users create an association of the chosen association type. |
| **Stereotype-Definition Creation Option** | Lets users create a stereotype definition. |
| **Run Script Option** | Runs a script when selected. |
| **Mapping Option** | Lets users create a mapping. |

Creation options, run script options and mapping options can each contain a **Submenu Menu** and **Menu Options** of their own.

### Option settings

The option types share most of their settings. Where a setting is only available on some, the last column says which.

| Setting | What it does | Available on |
|---------|--------------|--------------|
| **Shortcut** | The keyboard shortcut that triggers the option, such as `ctrl + shift + e`. | All |
| **Shortcut (macOS)** | Optional. When blank, **Shortcut** is used with `Ctrl` changed to `Command`. | All |
| **Icon** | The icon shown for the option. | Run script, mapping |
| **Default Name** | The default name of the new element. For element creation options, a function. When blank, the name is the element type's name prefixed with `New`. | Element, association, stereotype-definition creation |
| **Allow Multiple** | Lets the option be used more than once on the same element. | Element, association creation |
| **Api Model Name** | The C# property name generated for the option. | Element creation |
| **Trigger On Double-Click** | Triggers the option when the user double-clicks the element. | Run script, mapping |
| **Is Option Visible Function** | A JavaScript function that decides if the option is visible. | All |
| **Type Order** | Sets the order of the type against other types. | Element, association creation |
| **Order** | The order of the option in the menu. | Run script, mapping |
| **Menu Group** | The menu group the option is in. The first group is `0`. Groups are ordered by number and separated by dividers. | All |
| **Top Divider** | Adds a divider above the option. Use **Menu Group** instead where you can. | All |
| **Bottom Divider** | Adds a divider below the option. Use **Menu Group** instead where you can. | All |

Run script options also have a **Script** function, and [Dependencies](#dependencies). See [](xref:module-building.designers.designer-scripting).

An association creation option has two further stereotypes, **Source End Defaults** and **Target End Defaults**. Each sets whether the end **Is Navigable**, **Is Nullable** and **Is Collection** by default.

## Diagram settings

![The Workflow element type with Diagram Settings selected](images/element-settings-diagram-settings.png)

**Diagram Settings** makes an element open a diagram when a user double-clicks it, like the [Domain designer](xref:application-development.modelling.about-designers) does. It can contain:

| Child | What it is for |
|-------|----------------|
| **Context Menu** | The options in the diagram's right-click menu. |
| **Element Visual Settings** | How element types look on the diagram. |
| **Association Visual Settings** | How association types are drawn on the diagram. |

## Visual settings

An **Element Visual Settings** element describes how an element is drawn on a diagram.

| Setting | What it does |
|---------|--------------|
| **Auto-Resize Default** | Whether the element resizes itself by default. |
| **Anchor Segments** | A function that returns the stretches of the outline that lines attach to, as `[[from, to], ...]` where each point is `{x, y}`. A single point is `[p, p]`. Replaces **Anchor Points** when set. |
| **Anchor Spread** | How lines that share an anchor segment are positioned along it: `Off` or `Even`. Applies to curved lines only. |
| **Anchor Points** | Deprecated. Use **Anchor Segments**. Shown only while it has a value. |

It can contain draw settings, and child visuals:

| Child | What it does |
|-------|--------------|
| **Path Draw Settings** | Draws a path. Has **Path**, **Condition**, **Line Color**, **Line Width**, **Line Dash Array** and **Fill Color**, each as a function. |
| **Text Draw Settings** | Draws text. Has **Text**, **Condition** and **Style**, each as a function. |
| **SVG Resource Draw Settings** | Draws an SVG from the module's `resources` folder. Has **Resource Path** and a **Condition** function. |
| **Stereotypes Visual Settings** | Controls how stereotypes are drawn. |
| **Element Visual Settings** | A child visual. |

Text, SVG resource and stereotypes draw settings, and element visual settings, also have **Position Settings**, with **X**, **Y**, **Width** and **Height**, each as a function.

## Event settings

Event settings run a script when something happens to an element, package or association. Each event is a handler with a **Script** function and [Dependencies](#dependencies). See [Event-driven automation](xref:module-building.designers.designer-scripting#event-driven-automation) for examples.

| Event settings on | Events |
|-------------------|--------|
| **Element Event Settings** | On Created, On Changed, On Loaded, On Name Changed, On Mapped, On Deleted, On Type Changed |
| **Association Event Settings** | On Loaded, On Created, On Changed, On Name Changed, On Type Changed, On Deleted |
| **Package Event Settings** | On Loaded, On Created, On Changed |

## Script

A **Script** (shown as **Script Type**) holds JavaScript that other elements run.

| Setting | What it does |
|---------|--------------|
| **Type** | `Inline Script`, or `File Resource`. |
| **Script** | The JavaScript, for an inline script. |
| **File Path** | The location of the script file, relative to the `resources` folder in the module, for a file resource. |
| **Dependencies** | Other scripts this script needs. See [Dependencies](#dependencies). |

### Dependencies

Scripts, run script options, event handlers and suggestions each have a **Dependencies** setting: a list of **Script** elements. Use it to share functions and constants between scripts instead of copying them.

Before it runs a script, Intent Architect puts the code of each dependency in front of it, so the script can call anything they declare. A dependency's own dependencies come first. A script that two dependencies both need is included twice, so keep shared scripts to declarations that can safely repeat, such as `function` declarations.

## Suggestions

A **Suggestions** element contains **Suggestion** elements.

| Setting | What it does |
|---------|--------------|
| **Locations** | Where the suggestion appears: `Diagram`, `Model`, or both. |
| **Filter Function** | A JavaScript function that decides when the suggestion applies. |
| **Display Function** | A JavaScript function that returns the suggestion's text. |
| **Icon** | The icon shown for the suggestion. |
| **Script** | The JavaScript that runs when the suggestion is chosen. |
| **Order Priority** | Orders suggestions by this number first, and by title second. The default is `0`. |
| **Dependencies** | Scripts that run before the suggestion's script. See [Dependencies](#dependencies). |

## Mapping projection settings

![The Map from Domain mapping on Workflow Step, with Default Designer Domain and Lookup Types Class](images/element-settings-mapping-settings.png)

A **Mapping Settings** child on an element type (called **Mapping Projection Settings** in the model) lets users map the element to elements from another designer. You can map recursively: first the high-level elements, then their children one by one.

| Setting | What it does |
|---------|--------------|
| **Shortcut** | The keyboard shortcut that opens the mapping. |
| **Open On Double-Click** | Opens the mapping when the user double-clicks the element. |
| **Default Designer** | The designer the mapping dialog shows first. |
| **Option Source** | `Elements of Type` lists the elements from **Lookup Types**. `Lookup Element` lists the ones **Lookup Element Function** returns. |
| **Lookup Element Function** | A JavaScript function that returns the elements users can select in the mapping dialog. |
| **Lookup Types** | The element types users can select in the mapping dialog. |
| **Map From** | `Root Element` shows the top-level element and its children as a tree. `Child Elements` shows only the children, and lets users pick one. |
| **Auto-sync Type References** | Each time the designer loads, mapped elements update their types from the mapping source. |
| **Symbol** | The symbol that marks a mapped element in the tree. It is a left-pointing arrow by default. Use a Font Awesome icon name such as `fa-long-arrow-right`. |
| **Style** | Optional CSS for the symbol. |
| **Is Option Visible Function** | A JavaScript function that decides if the option is visible. |

Under it, each **Element Mapping** describes how one element type maps to another, and can contain child element mappings.

Here, a Domain **Class** maps to a **Workflow Step**, and a child mapping maps each of its **Attributes** to a **Step Input**:

![The Class to Workflow Step element mapping selected, with its Attribute to Step Input child mapping, From Type Class and To Type Workflow Step](images/element-settings-mapping-settings-granular.png)

| Setting | What it does |
|---------|--------------|
| **From Type** | The element type to map from, from the other designer. |
| **Has Type-Reference** | `Yes` requires the mapped element to have a type reference. `No` requires that it doesn't. `Not Applicable` ignores this. |
| **Has Children** | `Yes`, `No` or `Not Applicable`, for whether the mapped element must have children. |
| **Is Collection** | `Yes`, `No` or `Not Applicable`, for whether the mapped element must be a collection. |
| **Filter Function** | A JavaScript function that filters which elements match. |
| **Auto-select Children** | Selects all of an element's children when the user selects the element. |
| **Child Mapping Mode** | `Map to Type` maps at the type level only. `Traverse` lets users drill into the children. |
| **To Type** | The element type to map to, from your designer. |
| **Use Mapping Settings** | When **Child Mapping Mode** is `Traverse`, the mapping settings to use while traversing. |

## Advanced mappings

**Mapping Settings** directly under a **Designer Settings** element defines advanced mappings between two sets of mappable elements, such as the properties of a command and a class. It has:

| Child | What it is for |
|-------|----------------|
| **Source Mapping** | The mappable elements the user maps from. Has a **Root Element Function**, which returns the id of the root element. |
| **Target Mapping** | The mappable elements the user maps to. Has a **Root Element Function**. |
| **Mapping Types** | Settings for the kinds of mapping allowed, such as **Sources**, **Targets**, arrow types, **Represents** and a **Validation Function**. |

The setting **Is Required Function** decides if the mapping is required.

A **Mappable Elements Package** contains **Mappable Element Settings**, which describe the elements that can be mapped. Each one has a **Represents** value (`Data`, `Invokable`, `Class` or `Event`), functions to filter, display and validate the element, and settings for whether it can be traversed. See the reference below for what each setting does.

For examples and the scripting API, see [](xref:module-building.designers.designer-scripting-advanced-mappings).
