# Open Fridge

Tick what you have in the kitchen and see what you can cook. A chat built with
[AI Connect](https://github.com/tensorpass/aiconnect) answers questions about the recipes and suggests swaps.

It is a static page with no build step and no server. The chat has three tools, `find_recipes`, `get_recipe` and
`find_swap`, which run in the page and use the same code as the ingredient buttons. The assistant can therefore see
the ingredients you ticked.

## Status

The recipe finder is tested. The chat's tools work when called directly, but the chat has not been tested with a real
AI answer yet. Built with the help of Claude.

## Run it

```bash
python3 -m http.server 4620
```

Open http://localhost:4620. The recipe finder works right away. To get answers from the chat, connect an AI account
through the options it shows, or add a site key.

## Add a site key

A TensorPass site key gives each visitor a few free answers without signing in. Create one at
https://plan.tensorpass.app/sites, then add `data-site-key="tpk_..."` to the last script tag in `index.html`.
The key is public and is meant to be in the page. Free questions go to an AI provider that may use them for training.

## Test

```bash
node --test
```

## Files

| File | What it holds |
|---|---|
| `index.html`, `style.css` | The page and the chat element |
| `recipes.js` | The recipes, swaps and search |
| `app.js` | The ingredient buttons and the chat's tools |
