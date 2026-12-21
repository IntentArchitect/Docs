---
uid: application-development.code-weaving-and-generation.about-code-management-html
description: "How to control code management for HTML files using Intent.Code.Weaving.Html, including the intent-merge, intent-manage and intent-ignore attributes, element matching, and files that aren't woven."
---
# HTML Code Management

This article explains how to control [Code Management](xref:application-development.code-management.about-code-management) behaviour for `.html` files that the `Intent.Code.Weaving.Html` module merges.

## Overview of how it works

When the Software Factory generates an HTML file that already exists, the HTML weaver merges the generated content into the existing file instead of overwriting it. It walks both files element by element. For each element it reads instructions, which are `intent-*` attributes, to decide whether the generated content may add, replace or remove that element's children.

## Which files are woven

A file is woven only when the template that generates it opts in by deriving from `HtmlTemplateBase`. HTML templates created with the Module Builder do this. Templates that derive from another base don't. They decide for themselves what happens to an existing file, and the `intent-*` attributes have no effect in their files.

For example, Intent.Angular's `src/index.html` isn't woven. Adding `intent-ignore` to its `<head>` doesn't stop the Software Factory from changing it.

To stop the Software Factory changing a file that isn't woven, right-click the file's change in the Software Factory's changes and choose **Ignore Change**. The ignore is saved in the application's `.application.output.config.xml`. Commit that file, so that your teammates and the [Software Factory CLI](xref:tools.software-factory-cli) honour it too (see [Git and SCM guidance](xref:application-development.applications-and-solutions.git-and-scm-guidance)). Choose **Unignore Change** to have the Software Factory update the file again.

## Default behaviour: the existing file wins

With no instructions, nothing in the existing file is added, replaced or removed. Generated elements that aren't in the existing file aren't added either.

## Instructions

An instruction is an attribute on an element, and it governs that element's **children**. The instructions that count are the ones in the existing file. The template's instructions are written only when the file is first created, so you can add, change or remove instructions in your file and the weaver follows them.

| Attribute | Effect on the element's children |
|---|---|
| `intent-merge` | Adds generated children and replaces matching ones. Never removes. |
| `intent-manage` (no value) | Adds, replaces and removes, so the children match what the template generates. |
| `intent-manage="add overwrite remove"` | Allows only the actions listed, in any combination. |
| `intent-can-add`, `intent-can-overwrite`, `intent-can-remove` | Allows one action each. Combine them on the same element as needed. |
| `intent-ignore` | Applies to the element itself: it's never replaced or removed, and nothing inside it is changed. |
| `intent-id="key"` | Gives the element a key to be matched by. See [Matching](#matching). |

When the weaver saves a file, an attribute with no value is written with an empty value, so `intent-manage` becomes `intent-manage=""`. The two mean the same.

### Examples

Every example below uses the same generated content:

```html
<div class="toolbar" intent-merge>
  <button id="save">Save</button>
  <button id="cancel">Cancel</button>
</div>
```

In each, the existing file has changed the **Save** button's text and added a **Help** button. Only the toolbar's instruction differs.

**No instruction.** Nothing changes:

```html
<div class="toolbar">
  <button id="save">Save changes</button>
  <button id="help">Help</button>
</div>
```

**`intent-merge`.** **Save** is replaced, **Cancel** is added and **Help** is kept:

```html
<div class="toolbar" intent-merge="">
  <button id="save">Save</button>
  <button id="cancel">Cancel</button>
  <button id="help">Help</button>
</div>
```

**`intent-manage`.** **Save** is replaced, **Cancel** is added and **Help** is removed, because the template doesn't generate it:

```html
<div class="toolbar" intent-manage="">
  <button id="save">Save</button>
  <button id="cancel">Cancel</button>
</div>
```

**`intent-manage` with `intent-ignore` on the buttons you own.** Inside a managed parent, an ignored child is neither replaced nor removed:

```html
<div class="toolbar" intent-manage="">
  <button id="save" intent-ignore="">Save changes</button>
  <button id="cancel">Cancel</button>
  <button id="help" intent-ignore="">Help</button>
</div>
```

**`intent-can-add`.** **Cancel** is added. Nothing is replaced or removed:

```html
<div class="toolbar" intent-can-add="">
  <button id="save">Save changes</button>
  <button id="cancel">Cancel</button>
  <button id="help">Help</button>
</div>
```

**`intent-manage="add remove"`.** **Cancel** is added and **Help** is removed, but **Save** isn't replaced:

```html
<div class="toolbar" intent-manage="add remove">
  <button id="save">Save changes</button>
  <button id="cancel">Cancel</button>
</div>
```

## Matching

The weaver pairs each generated element with an existing one:

1. By `intent-id`, if the generated element has one.
2. Otherwise by `id`.
3. Otherwise by its position among its parent's children of the same tag, for example the second `<li>`.

An `intent-id` or `id` is looked up across the whole file, not just under the parent, so keep them unique. If the match is somewhere else in the file, that element is replaced where it is, and nothing is added under the parent. Matching by position breaks when elements are added or removed before it. Give every element whose parent adds, replaces or removes children an `intent-id` or `id`.

## Replacing and merging

When its parent allows overwrite, a matching child is replaced whole, with its attributes, text and children. If the existing child has any `intent-*` instruction of its own, other than `intent-id`, it isn't replaced. Instead, the weaver merges into it, following its own instruction, so its attributes and text stay as they are.

Text is never merged on its own. An element's text changes only when the whole element is replaced.

## Things to know

- The `intent-*` attributes stay in the file and in the HTML that's served.
- When an element allows removal (`intent-manage` with no value or with `remove`, or `intent-can-remove`), comments and loose text directly inside it are removed on every run, even when no element is. To keep them, put them inside a child that has `intent-ignore`, or inside an element that doesn't allow removal.
- An instruction's value is ignored, except for `intent-manage`. `intent-ignore="false"` still ignores the element.
- `intent-manage` with any value other than empty grants only the actions its value names. `intent-manage="true"` grants nothing, so it behaves like no instruction.
- The action names in `intent-manage` are matched as parts of the value, so `intent-manage="no-remove"` allows removal.

The last two behaviours are logged to be fixed as ADO-2604. Until then, use `intent-manage` with no value for full management, and list only `add`, `overwrite` and `remove` in its value.
