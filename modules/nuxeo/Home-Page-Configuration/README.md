# Home Page Configuration

This module allows the user for configuring the widgets they want to display in their home page.

<img src="README-Images/01-Customize.jpg" alt="Home Dashboard" width="1000">

It can easily be tuned: modify the behavior of widgets, add new widgets, remove, etc.

> [!NOTE]
>The chosen configuration is saved for each user, so they get it back even if they change browser or clear their cache, remove their local storage, etc.

## Prerequisites

* Nuxeo Web UI
* The [`nuxeo-user-preferences`](https://github.com/nuxeo/nuxeo-studio-community-cookbook/tree/master/modules/nuxeo/nuxeo-user-preferences) element must has been imported in you Designer
* Nuxeo LTS 2025.16 or greater / Nuxeo LTS 2023.45 or greater, as required by `nuxeo-user-preferences`.
  * With 2025.16 (and 2023.45), only administrators can create a user preference, so other users can't save their configuration. Use 2025.17 or greater (see `nuxeo-user-preferences`).
* The "Repository Overview" widget uses the OpenSearch passthrough (like the Analytics of Web UI)

> [!NOTE]
> For previous versions, use the content of the "Before 2025.16 or 2023.45" folder.
> But we sure recommand you use the latest versions. Especilaly here: This saves you time and effort of using a custom document type that you have to setup (permissions, etc.)

## Description

Once installed, users have a "Customize Home Page" button available at the top-right of the home page. From there, they can organize the available widgets in 2 columns, by drag and dropping:

<img src="README-Images/02-Config.jpg" alt="Home Dashboard" width="600">

By default, the module provides several widgets. They are made available depending on the user and their permission. For example, the "Repository Overview" is only for administrators (this can be changed, see below).

Once imported in your Studio project, you can of course (and you likely will) change some of them. For example, tune the search for the "Recently Approved", or the search for the "Expired", etc.

## How Does it Work?

1. **Displaying the Widgets**

`nuxeo-home-page-layout` is the element displaying the widgets:

1. It loads the user configuration (the `HomePageConfiguration` user preference). When there is none, the default configuration applies.
2. Then displays the widgets in their columns

Displaying the widget is done by `nuxeo-home-host`, which dynamically creates the element. This requires all possible widgets to be explicitely imported (in `nuxeo-home-host`) with the corresponding `<link ...`.

Each widget is created once, then refreshes its content every time it becomes visible (when the user goes back to the home page).

> [!WARNING]
> When you add a new widget, or want to remove a widget you don't use in your projects, think about updating both `nuxeo-home-host.html` and the `HomePageConfig_GetAvailableWidgets` Automation Script.

## Installation

> [!NOTE]
> As there are ~30 files and some folders to create, using the GitHub access for your Studio project will save you some time. See:
> 
> * [Studio Direct Git Access](https://doc.nuxeo.com/studio/direct-git-access/)
> * and [HOWTO: Develop Faster with Git and Your Nuxeo Studio Project](https://doc.nuxeo.com/studio/how-to-work-with-git-and-studio-project/)

> [!TIP]
> You can, of course, rename any elements in this module, to fit your naming convention or the way you organize files. Just make sure to rename them everywhere. For example:
> 
> * if you change the name of `HomePageConfig_GetAvailableWidgets` JS automation, think about changing it everywhere it is used (Designer and Modeler, if called in another script).
> * If you change the name(s), the structure and/or the location of the files, also update all the `link rel="import" href="...`

### Studio Designer

#### Import the elements and their structure

* In Nuxeo Studio Designer > Resources, import everything (folder included) that you can find at Designer > In-Resources
  * Keep the organization and names, or change the `<Link...`>
* It is important that `nuxeo-home.html` is at the root of the UI folder, so don't move/rename this one.

#### Merge (or import) the translations

The module is localized and uses translation keys. It provides the json localization files in EN and FR. See [Merge-with-translations](designer/Merge-with-translations)

* If you don't already have a translation file, just import these.
* If you have one, _merge_ the content of the files from the module (This means do not just select all > copy > paste, or you'll have extra `{` and `}` that will cause serious deployment issues. Instead, just copy the content inside the curly brackets, and paste it in your messages-....json file(s)

#### Import the `nuxeo-user-preferences` element

You can find it in the community cookbook, [here](https://github.com/nuxeo/nuxeo-studio-community-cookbook/tree/master/modules/nuxeo/nuxeo-user-preferences)

Typically, add it to the "elements" folder. If this folder is not in your Designer, just create it.

### Studio Modeler

#### Automation Scripts

* Create all the AutomationScript you can find in the [modeler](modeler) folder.
* Again, if you rename a chain, rename it everywhere

> [!NOTE]
> `HomePageConfig_workflowGetStatusBarMetrics` (status bar of the "Workflows" widget) counts at most 1,000 tasks per group (on schedule/due today/past due), which is the default maximum page size of `Repository.Query`. Above that, the ratios are approximate.

#### Page Provider

The "Workflows" widget uses a page provider, that you must create in Modeler > Page Providers:

* ID: `HomePageConfiguration_WorkflowStatus`
* Query filter: `ecm:primaryType = 'RoutingTask' AND ecm:currentLifeCycleState = 'opened'`
  * :warning: Delete the default filter, only use the above values (tasks are hidden in navigation, the default filter would exclude them all).
* (Optional) Default sort: `nt:dueDate`, ascending.

If you remove the "Workflows" widget, you don't need this page provider.


## Tuning the module once installed (or before installation/import)

### Check `nuxeo-user-preferences` is correctly imported

Open the pages that use it: `nuxeo-home-page-user-config.html` and `nuxeo-home-page-layout.html`. By default, they assume it is in the `elements`folder. Change their `<link ...` declaration as needed.

### Tune the list of widgets available

Just update the `HomePageConfig_GetAvailableWidgets` Automation Script accordingly. You can tune depending on the fact the user belongs to a certain group, or a list of groups, etc. (`currentUser.allGroups` includes the groups inherited from parent groups, `currentUser.groups` only the direct groups).

For example, you could have a "Recently Opened Legal Cases" widget available only for users of the "CaseInvestigators" and the "Legal" group. 

### Remove widgets you don't use

If you don't want some of these widgets:

* Delete their file in their enclosing folder
* Update the `HomePageConfig_GetAvailableWidgets` Automation Script, to return only the available widgets depending on the user.
* Update `nuxeo-home-host.html` and remove the corresponding `<link ...`

### Tune one widget behavior

This is one of the main reasons why this module is in the Nuxeo Studio Community Cookbook: It can be easily tuned since you have all the source. So, to tune a widget behavior, just look at its HTML/JS and tune it. For example, the `nuxeo-home-expired` widgets listed the widgets whose `dc:expired` field is lower than "now." You may want, instead, to:

* Get documents expired only during the last month
* Or testing only `dc:expired` is not enough, you also to test other fields
* Or ...

Just open nuxeo-home-expired.html find the `_getExpiredNxql` function, and tune it accordingly.

The same goes for all the provided widgets

> [!NOTE]
> The "Repository Overview" widget computes the size of the binaries by aggregating the distinct binaries (files). Above 10,000 distinct binaries, the displayed size is a lower bound (displayed with a "+"). See `MAX_DISTINCT_BINARIES` in `repository-overview-analytics-behavior.html`.

### Add a new widget

The [NewWidgetExample.html](designer/in-Resources/nuxeo-home/nuxeo-home-widgets/NewWidgetExample.html) explains the main principles: Required `link..`, required `visible`, ...

Do not forget to also:

* Add it to the `HomePageConfig_GetAvailableWidgets` Automation Script.
* And add it to `nuxeo-home-host.html` with the corresponding `<link ...`

### Change the default configuration

The default configuration is applied when the users never set up a new configuration. It displays the same elements as the default nuxeo-home:

* Column 1: _Recently Edited_ and _Recently Viewed_
* Column 2: _Tasks_ and _Favorites_

If you want to change the default configuration, update `DEFAULT_CONFIG` in the `nuxeo-home-config-behavior.html` file.
