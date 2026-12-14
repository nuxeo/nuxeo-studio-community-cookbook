# json-export-bookmarklet

A browser bookmarklet that displays the JSON of the document currently viewed in Nuxeo Web UI, using the REST API.

## Prerequisites

None. Works with any Nuxeo Web UI instance. Uses the current browser session.

## Usage

On a document page in Web UI, click the bookmarklet. A new tab opens with the document JSON:

* Collapsible tree with syntax coloring
* Expand all / Collapse all
* Copy JSON / Download

The JSON is fetched from `/api/v1/repo/<repo>/(id|path)/...` with all schemas (`properties=*`) and the `acls` and `permissions` enrichers.

## Installation

1. Create a new bookmark in your browser.
2. Paste the content of [json-export-bookmarklet.js](json-export-bookmarklet.js) as the URL.

## Issues and Limitations

* Works with these Web UI URLs:
  * `ui/#!/browse/<path>`
  * `ui/#!/doc/<uid>`
  * `ui/doc?id=<uid>` (permalink)
  * Any of the above prefixed with `repo/<repository>/`
* The bookmarklet code must not contain `//` comments or a literal `%` character.

## Editing

The `.prettierrc` in this folder sets the Prettier line width to 160, matching the current formatting of `json-export-bookmarklet.js`. Formatting the file with Prettier then only changes the lines you actually edit.
