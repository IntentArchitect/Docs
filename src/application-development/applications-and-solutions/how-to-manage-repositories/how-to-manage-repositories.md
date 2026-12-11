---
uid: application-development.applications-and-solutions.how-to-manage-repositories
description: "How to add, configure, and order Asset Repositories in Intent Architect so Modules and Application Templates can be discovered from official or local sources."
---
# How to manage Repositories

Asset Repositories manages the repository locations that are searched when discovering Modules and Application Templates. The official Intent Architect server `https://intentarchitect.com/` is available as a repository hosting all the official (and largely Open Source) Modules for use. It can also host any [private modules your organization has published](xref:module-building.module-distribution#publish-to-the-intent-architect-module-server), which you see automatically when signed in with an account in your organization. Additional sources can be added too which can point to a physical drive, remote/network locations or the URL of a [self-hosted module server](https://docs.intentarchitect.com/tools/module-server/module-server.html).

## Locate the Manage Repositories dialog

There are a few ways to locate the Repository Management dialog.

### Profile Menu

From any screen within Intent Architect, click on the top right Profile menu and select `Manage Repositories`.

![Profile Menu](images/menu-manage-repositories.png)

### Solution Settings

Within the Intent Architect solution settings locate the `Manage Repositories` button like below.

![Solution Settings](images/solution-manage-repositories.png)

### Modules

Within any Modules view, locate the gear icon at the top right of the screen.

![Modules](images/modules-manage-repositories.png)

## Repository Management layout

![Default Layout](images/repository-management-diaglog-default.png)

At the very least you will always see the Intent Architect repository listed here, it's built-in and cannot be modified or removed on this screen.

A new Repository can be added by clicking on the `Add New` button, and one can browse to the desired location by clicking on the Browse button in order to set the Repository location. This location can be any valid path for your operating system, including relative (for solution level repositories) paths, fully qualified paths, UNC paths or the URL for a [self-hosted module servers](https://docs.intentarchitect.com/tools/module-server/module-server.html).

The arrow buttons allow you to adjust the order in which Intent Architect searches in each Repository. The top most Repository will be visited first and the bottom most Repository will be visited last.

![Location and Status](images/repository-location-and-status.png)

Each Repository has a hyperlink (clicking on it opens up your File explorer on that location) and a counter badge next to it (indicating how many modules it detected at that location).

### Repository Context

Each configured Repository has a `Context` dropdown that decides where its configuration is saved and who uses it:

| Name                | Description |
|---------------------|-|
| Global              | Saved in your operating system's user folder. Used by every Intent Architect Solution you open. |
| Current Solution    | Saved in an `intent.repositories.config` file next to the Solution's `.isln` file. Used only by the current Solution's Applications. Relative paths resolve from the Solution's folder. |
| Current Application | Saved in an `intent.repositories.config` file in the Application's folder. Used only by that Application. Offered when you open the dialog from an Application whose folder isn't the Solution's folder. |
| Current Worktree    | Saved in the worktree's private git folder (`.git/worktrees/<name>/intent.repositories.config` in the main clone). Used only while the Solution is opened from that [git worktree](#repositories-in-a-git-worktree). Offered only when the Solution is in a linked git worktree. |

Tick **Exclude from "All"** on a Repository to leave its results out when **All** is chosen on the Modules Management or Application Template screens. You can still select it directly.

### Repositories in a git worktree

When you open a Solution from a linked git worktree, such as one created for a branch or for an [agent working in parallel](xref:how-to.run-agents-in-parallel), use the **Current Worktree** context for a Repository that only that worktree needs.

This is most useful when an AI agent works across several repositories at once. For example, an agent changes a module in a worktree of your modules repository, and tests it in an application in a worktree of another repository. Add a **Current Worktree** Repository to the application's worktree that points at the folder the module's worktree builds its `.imod` files into. The application then installs the module as it is on the agent's branch:

- your main clone, and the other agents' worktrees, keep using the modules they had.
- several agents can each test their own version of the same module side by side.
- nothing needs undoing when the work is done: removing the worktree removes the Repository.

A worktree Repository:

- is never committed, because it's saved in git's private folder for the worktree rather than in the working tree.
- isn't seen by the main clone or by other worktrees.
- is deleted by git when the worktree is removed.
- resolves a relative path from the worktree's root folder.

It's listed and ordered with the Repositories of the other contexts.
