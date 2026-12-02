---
description: Reusable frontend implementation learnings for this repository
applyTo: 'youtube-Frontend/src/**/*.{jsx,tsx,css}'
---

## Learnings

- Search inputs (`type="search"`) can show a browser-native clear (×) control, separate from an app's close/back button. If the design should not expose that clear control, use `type="text"` (or deliberately style the native control) and keep close behavior separate; verify that closing and reopening the search does not unintentionally discard the query.
