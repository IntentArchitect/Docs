---
uid: module-building.apis.backwards-compatibility
description: "Keep your modules working as Intent Architect and the modules they build on move forward: when breaking changes can happen, what to check before you upgrade, how to pin the SDK and the Intent Architect versions your module supports, and the minimum Intent Architect version for each SDK version."
---
# Keep your modules compatible with Intent Architect

Your module is built against the `Intent.SoftwareFactory.SDK` package and the packages of the modules it builds on, such as `Intent.Modules.Common.CSharp`. As long as those stay on versions your applications' Intent Architect supports, your module keeps working, and you choose when to move it forward.

## When breaking changes can happen

- **Intent Architect** only breaks the APIs modules use in a major version. The release notes say what changed and how to update. Before that, the previous SDK marks anything that is going away as `[Obsolete]`, so your build warns you early.
- **Major versions install side by side.** Each one is a separate application, so you can update your modules on your own schedule.
- **Modules** raise their major version when they break their own APIs, such as a template's public members or the `Api` classes they generate. Their release notes describe the change.

Minor and patch versions never contain breaking changes. Intent Architect tests every release against previously released modules, so modules built against an older SDK keep loading.

## Before you upgrade

When you move your module to a newer SDK, or to newer versions of the modules it builds on, ask your agent to do the upgrade and check it, or work through these steps yourself:

1. **Read the release notes** of Intent Architect and of each module you update.
2. **Update the package references** in your module's `.csproj`, then build. Fix every `[Obsolete]` warning now, while the old API still works.
3. **Raise the minimum Intent Architect version** your module supports, if the new SDK needs it. See [Choose the versions you support](#choose-the-versions-you-support).
4. **Raise your module's version,** and update the `dependency` versions in the `.imodspec` for any module whose newer features you now rely on.
5. **Try it in an application.** Install the new version, run the Software Factory and build. Run the Software Factory a second time to check that it leaves every file unchanged.

## Choose the versions you support

Two settings decide which Intent Architect versions your module works with:

- **The SDK version** in your `.csproj` sets the oldest Intent Architect version your module can run on. Each SDK version needs at least the Intent Architect version listed in [the tables below](#minimum-intent-architect-version-for-each-sdk).
- **`supportedClientVersions`** in your `.imodspec` is the range of Intent Architect versions you declare, such as `[5.1.0-a,7.0.0-a)`. Intent Architect hides your module from versions outside that range. See [](xref:module-building.module-manifest).

Keep them in step. When you run the Software Factory on your module, it checks that the lower bound of `supportedClientVersions` is at least the version your SDK needs, and reports an error if it isn't.

To reach the most applications, pin the SDK to the oldest version that has the APIs you use, rather than the latest:

```xml
<PackageReference Include="Intent.SoftwareFactory.SDK" Version="3.14.0" />
```

Use an exact version, not a floating one such as `3.*`, so a restore never moves your module to an SDK that needs a newer Intent Architect.

## Modules that depend on other modules

Each `dependency` in your `.imodspec` names the oldest version of that module yours works with. Applications that install your module get at least that version. Raise it only when you use something that version doesn't have, so you don't force upgrades on the applications that use your module.

An **interoperability** rule installs a module automatically when another module is present. Because it updates applications without asking, use it with care. See [Interoperability](xref:module-building.module-manifest#interoperability).

## Get help

If your module uses an API that was made obsolete or removed, and the release notes don't cover your case, contact Intent Architect support.

## Minimum Intent Architect version for each SDK

A module built against a version of an SDK package needs at least the Intent Architect version listed for it.

### `Intent.SoftwareFactory.SDK`

The [Intent.SoftwareFactory.SDK](https://www.nuget.org/packages/Intent.SoftwareFactory.SDK) NuGet package:

|SDK version   |Minimum required Intent Architect version|
|--------------|-----------------------------------------|
|3.18.0        |6.0.0-a|
|3.17.0        |5.4.2-a|
|3.16.0        |5.4.1-a|
|3.15.0        |5.1.0-a|
|3.14.1        |5.0.2-a|
|3.14.0        |5.0.0-a|
|3.13.1        |4.6.2-a|
|3.13.0        |4.6.0-a|
|3.12.1        |4.5.25-a|
|3.12.0        |4.5.21-a|
|3.11.0        |4.5.18-a|
|3.10.0        |4.5.15-a|
|3.9.0         |4.5.0-a|
|3.8.0-pre.2   |4.4.0-beta.2|
|3.8.0-pre.1   |4.4.0-alpha.0|
|3.8.0-pre.0   |4.4.0-alpha.0|
|3.7.0         |4.3.0|
|3.6.0-pre.6   |4.2.4-pre.1|
|3.6.0-pre.5   |4.2.4-beta.5|
|3.6.0-pre.4   |4.2.4-beta.2|
|3.6.0-pre.3   |4.2.4-beta.2|
|3.6.0-pre.2   |4.2.0-beta.0|
|3.6.0-pre.1   |4.2.0-beta.0|
|3.6.0-pre.0   |4.1.3-pre.3|
|3.5.0-pre.3   |4.1.2-pre.1|
|3.5.0-pre.2   |4.1.0-alpha.27|
|3.5.0-pre.1   |4.1.0-alpha.13|
|3.5.0-pre.0   |4.1.0-alpha.13|
|3.4.2         |4.0.1-pre.2|
|3.4.2-pre.0   |4.0.0-beta.10|
|3.4.1         |4.0.0-beta.5|

> [!NOTE]
> SDK versions prior to `3.4.1` have not been captured.

### `Intent.Persistence.SDK`

|SDK version   |Minimum required Intent Architect version|
|--------------|-----------------------------------------|
|1.0.3         |4.6.0-a|
|1.0.2         |4.5.18-a|
|1.0.1         |4.5.0-a|

> [!NOTE]
> SDK versions prior to `1.0.1` have not been captured.
