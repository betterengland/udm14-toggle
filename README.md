<p align="center">
  <img src="docs/banner.svg" alt="Web Only Toggle: one click, no AI answers, just links" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Chrome-supported-1A73E8?logo=googlechrome&logoColor=white" alt="Chrome">
  <img src="https://img.shields.io/badge/Brave-supported-1A73E8?logo=brave&logoColor=white" alt="Brave">
  <img src="https://img.shields.io/badge/Edge-supported-1A73E8?logo=microsoftedge&logoColor=white" alt="Edge">
  <img src="https://img.shields.io/badge/Firefox-supported-1A73E8?logo=firefoxbrowser&logoColor=white" alt="Firefox">
  <img src="https://img.shields.io/badge/tracking-none-1A73E8" alt="No tracking">
</p>

A one-click toolbar switch that turns off AI answers in search results.

- **Google:** adds `&udm=14` to your searches, which opens Google's plain "Web" view: just links, no AI Overviews, knowledge panels or shopping modules.
- **Brave Search:** sends searches to Brave's own locked no-AI site (`noai.search.brave.com`).

## Before and after

<table>
  <tr>
    <th align="center">○ Off: AI Overview</th>
    <th align="center">● On: just the links</th>
  </tr>
  <tr>
    <td><img src="docs/off-ai-search.jpg" alt="Google results with an AI Overview at the top, toggle off"></td>
    <td><img src="docs/on-web-search.jpg" alt="Google Web results with plain links, toggle on"></td>
  </tr>
</table>

> [!TIP]
> Blue dot = on. Gray ring = off. Click the icon or press **Alt+Shift+W** to switch. If you're on a results page, it reloads in the new mode.

The Images, News and Videos tabs still work while it's on. It works in Chrome, Brave, Edge and other Chromium browsers, with either Google or Brave Search as your engine. A Firefox manifest is in `firefox/`.

No popup, no settings, no tracking. It only has access to google.com and search.brave.com.

## Install (Chrome, Brave, Edge)

1. Download or clone this repo somewhere permanent, e.g. `~/browser-extensions/udm14-toggle`. The browser loads it from that folder, so don't delete it.
2. Go to `chrome://extensions` (or the ⋮ menu → Extensions), turn on **Developer mode** (top right), click **Load unpacked**, and pick the `udm14-toggle` folder.
3. If it doesn't pin itself, pin it from the puzzle-piece menu.

After changing any files, hit the reload arrow on the extension's card in `chrome://extensions`.

## Firefox

Copy `firefox/manifest.json` over the root `manifest.json`, then:

- **Try it:** `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on...** → pick `manifest.json`. Lasts until Firefox restarts.
- **Keep it:** regular Firefox only keeps signed add-ons. Zip the folder's contents and upload it at addons.mozilla.org/developers as an "On your own" (unlisted) add-on. Mozilla signs it automatically and gives you an `.xpi` to install.

If searches don't change, open `about:addons` → the extension → **Permissions**, and allow google.com and search.brave.com.

## How it works

Everything is in `background.js`. While the switch is on, it adds three browser network rules:

1. Google search page loads are redirected to the same URL plus `udm=14`.
2. Google searches that already name a results tab (`udm=` or `tbm=`, e.g. Images) are left alone, so tabs keep working and nothing loops.
3. Brave Search page loads are redirected to `noai.search.brave.com`, same query, with any AI `conversation=` id removed.

Turning it off removes the rules. Only `google.com` is covered, not country versions like google.co.uk.
