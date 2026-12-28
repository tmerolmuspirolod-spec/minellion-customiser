# minellion-customiser

A userscript that changes how [minellion.io](https://minellion.io) looks for you. Nobody else sees the changes.

## What it does

- **Customiser:** backgrounds, colours, buttons, text, size, filters and your own CSS. Twenty-two backgrounds come with it and you can use your own picture. Copy theme puts your settings on the clipboard to share, without your picture.
- **Previews:** every name style in the shop, to try on. It shows what a look costs and which ones are earned.

Both are in the game's menu. Alt+C and Alt+V open them too, Escape closes them.

## Install

Install [Violentmonkey](https://violentmonkey.github.io/) or Tampermonkey, open https://merolmuspi.dev/minellion-customiser.user.js and press Install. It updates itself.

## What it loads

The script and its backgrounds come from merolmuspi.dev, through the userscript manager. To fill in your name in Previews it asks minellion.io for your account and keeps only the name.

A theme from someone else can hold image links and CSS, which can load things from other sites. Load theme shows those first and asks.

| Path | What |
| --- | --- |
| `minellion-customiser.user.js` | The userscript |
| `pictures/` | The backgrounds, and `thumbs.webp` with a small one of each in the order of `ARENAS` in the script |

Raise `@version` with every change, or nobody gets it.
