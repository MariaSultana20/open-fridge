# Open Fridge

**Tick what's in your kitchen and see what you can cook.**

Open Fridge is a small recipe site with a chat assistant built on [AI Connect](https://github.com/tensorpass/aiconnect).
It is plain HTML, CSS and JavaScript, with no server, no build step and nothing to install.

**[Open the live demo](https://mariasultana20.github.io/open-fridge/)**

![Open Fridge with bread, egg and spinach ticked. The bread omelette comes first, marked "You have everything".](docs/screenshot.jpg)

## What it does

- **Finds recipes from your ingredients.** The recipes you can cook right now come first. The others say what is missing.
- **Understands everyday names.** "Cherry tomatoes" counts as tomato and "spaghetti" as pasta, but milk is not taken for
  coconut milk.
- **Gives the chat the same recipes.** The assistant can search them, read one out and look up a swap, and it can use the
  ingredients you ticked.
- **Works without AI.** The recipe finder needs no account.

## Run it

You need Python 3, which serves the files on your computer.

```bash
git clone https://github.com/MariaSultana20/open-fridge.git
cd open-fridge
python3 -m http.server 4620
```

Then open http://localhost:4620.

Try ticking **bread** and **egg**: the bread omelette, my own recipe, comes first.

## How the chat works

The page gives the AI three tools. They run in the visitor's browser and use the same search as the ingredient buttons.

```mermaid
flowchart LR
  A[You ask a question] --> B[AI model]
  B -->|calls a tool| C[Tools in app.js]
  C -->|looks up| D[recipes.js]
  C -->|returns the result| B
  B --> E[Answer in the chat]
```

| Tool | What it does | A question that needs it |
|---|---|---|
| `find_recipes` | Searches by ingredients, time or diet | "Something vegan in under 20 minutes" |
| `get_recipe` | Reads the amounts and steps of one recipe | "How do I make the lentil soup?" |
| `find_swap` | Finds a replacement for an ingredient | "I have no eggs. What can I use in the pancakes?" |

### A real answer

I asked the chat: **"I have no eggs. What can I use in the pancakes?"**

It looked up the egg swap, searched the recipes, read the pancake recipe, and answered:

> For the Banana oat pancakes from this site, you need 2 ripe bananas, 2 eggs and 80 g oats.
>
> Use ground flaxseed instead of egg: 1 tablespoon ground flaxseed mixed with 3 tablespoons water per egg. The pancakes
> will be softer.

The amounts and the swap match `recipes.js`.

<img src="docs/chat-answer.jpg" width="400" alt="The chat's steps, Looking through the recipes and Reading the recipe, above its full answer about replacing eggs with ground flaxseed">

The quote is the main part of the answer. It came through OpenRouter's automatic model choice in December 2026, and another
model may word it differently.

The assistant is told to recommend only recipes from the site, and never to promise that a dish is safe for an allergy.

## Turn on the chat's answers

The chat needs an AI account to answer. There are two ways to give it one:

1. **A site key.** Create one at https://plan.tensorpass.app/sites and add `data-site-key="tpk_..."` to the last script tag
   in `index.html`. Each visitor then gets 3 free answers in 24 hours without signing in. The key is public by design.
2. **The visitor's own account**, through the options the chat shows.

**Privacy:** free answers may be used to train AI models. If you sign in with OpenRouter, its key is kept in your browser,
where the page's scripts can read it. Use an account with a low spending limit, and keep private details out of the chat.

## Add a recipe

Add an entry to `RECIPES` in `recipes.js`. Its ingredients get their buttons on the page by themselves.

```js
{ id: 'bread-omelette', name: 'Bread omelette', minutes: 10, serves: 2, diet: ['vegetarian'],
  ingredients: { egg: '2', bread: '4 slices' },
  steps: ['Crack the eggs into a wide bowl...', 'Soak the bread in the egg...'] },
```

Write ingredient names in the singular, as in `egg`.

## Test it

With [Node.js](https://nodejs.org) installed:

```bash
node --test
```

Seven tests cover the ingredient names, the order of the results, the time and diet filters, and the swaps.

## What's in the project

| File | What it holds |
|---|---|
| `index.html`, `style.css` | The page and the chat element |
| `recipes.js` | The recipes, the swaps and the search |
| `app.js` | The ingredient buttons and the chat's tools |
| `recipes.test.js` | The tests |

## Status

- [x] Recipe finder, tested on desktop and phone sizes
- [x] The chat's three tools, tested by calling them directly
- [x] The chat with real AI answers, tested by hand with an OpenRouter account
- [x] A [live demo](https://mariasultana20.github.io/open-fridge/) on GitHub Pages

Built by [MariaSultana20](https://github.com/MariaSultana20) with the help of Claude.
