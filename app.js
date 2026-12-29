const { RECIPES, findRecipes, getRecipe, findSwap } = Kitchen;
const chosen = new Set();
const shelf = document.querySelector('#shelf');
const list = document.querySelector('#recipes');
const status = document.querySelector('#status');
const clear = document.querySelector('#clear');

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function draw() {
  const results = findRecipes({ ingredients: [...chosen] });
  const ready = results.filter(({ missing }) => missing.length === 0).length;
  status.textContent = chosen.size === 0
    ? `All ${results.length} recipes`
    : `${results.length} ${results.length === 1 ? 'recipe uses' : 'recipes use'} what you have` + (ready ? `, ${ready} ready to cook` : '');
  clear.hidden = chosen.size === 0;
  list.replaceChildren(...results.map(({ recipe, missing }) => {
    const need = chosen.size === 0 ? '' : missing.length === 0 ? 'You have everything' : `Still needed: ${missing.join(', ')}`;
    const item = el('details', { id: recipe.id, className: chosen.size && !missing.length ? 'ready' : '' },
      el('summary', {},
        el('span', { className: 'name', textContent: recipe.name }),
        el('span', { className: 'facts', textContent: `${recipe.minutes} min, serves ${recipe.serves}` }),
        ...(need ? [el('span', { className: 'need', textContent: need })] : [])),
      el('ul', {}, ...Object.entries(recipe.ingredients).map(([name, amount]) => el('li', {}, el('b', { textContent: name }), ` ${amount}`))),
      el('ol', {}, ...recipe.steps.map((step) => el('li', { textContent: step }))));
    return item;
  }));
}

function openRecipe(id) {
  if (!document.getElementById(id)) reset();
  const item = document.getElementById(id);
  item.open = true;
  item.scrollIntoView({ block: 'center' });
  item.querySelector('summary').focus({ preventScroll: true });
}

function reset() {
  chosen.clear();
  for (const button of shelf.children) button.setAttribute('aria-pressed', 'false');
  draw();
}

for (const name of [...new Set(RECIPES.flatMap((recipe) => Object.keys(recipe.ingredients)))].sort()) {
  const button = el('button', { type: 'button', textContent: name });
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    if (!chosen.delete(name)) chosen.add(name);
    button.setAttribute('aria-pressed', String(chosen.has(name)));
    draw();
  });
  shelf.append(button);
}
clear.addEventListener('click', () => { reset(); shelf.firstElementChild.focus(); });
draw();

// The chat's tools run here in the page, so no server is needed.
const text = (description) => ({ type: 'string', description });
const TOOLS = [
  { name: 'find_recipes',
    description: "Search this site's recipes. Returns what the visitor has and what is missing for each, best match first. Leave ingredients out to use the ones ticked on the page.",
    inputSchema: { type: 'object', properties: {
      ingredients: { type: 'array', items: { type: 'string' }, description: 'Ingredients the visitor has, in English' },
      maxMinutes: { type: 'number', description: 'Longest cooking time in minutes' },
      diet: { type: 'string', enum: ['vegetarian', 'vegan'] } } } },
  { name: 'get_recipe', description: 'Get the amounts and steps of one recipe.',
    inputSchema: { type: 'object', properties: { id: text('The id from find_recipes') }, required: ['id'] } },
  { name: 'find_swap', description: 'Find what can replace an ingredient.',
    inputSchema: { type: 'object', properties: { ingredient: text('One ingredient, in English') }, required: ['ingredient'] } },
];

const chat = document.querySelector('aiconnect-chat');
chat.tools = {
  async listTools() { return TOOLS; },
  async callTool(name, args = {}) {
    if (name === 'find_recipes') {
      const ingredients = args.ingredients?.length ? args.ingredients : [...chosen];
      return JSON.stringify(findRecipes({ ...args, ingredients }).map(({ recipe, matched, missing }) =>
        ({ id: recipe.id, name: recipe.name, minutes: recipe.minutes, diet: recipe.diet, matched, missing })));
    }
    if (name === 'get_recipe') {
      const recipe = getRecipe(args.id);
      if (!recipe) throw new Error(`No recipe has the id ${args.id}`);
      return JSON.stringify(recipe);
    }
    if (name === 'find_swap') return findSwap(args.ingredient) ?? 'This site lists no swap for that ingredient.';
    throw new Error(`Unknown tool ${name}`);
  },
};

// Under an answer, a button opens each recipe the assistant looked up.
chat.renderToolResults = (turn) => {
  const ids = new Set();
  for (const { call, result } of turn.tools) {
    if (!result) continue;
    try {
      if (call.name === 'find_recipes') JSON.parse(result).slice(0, 3).forEach(({ id }) => ids.add(id));
      if (call.name === 'get_recipe') ids.add(JSON.parse(result).id);
    } catch { /* A failed call returns plain text and has no recipe to open. */ }
  }
  if (!ids.size) return null;
  return el('div', { className: 'recipe-links' }, ...[...ids].map((id) => {
    const button = el('button', { type: 'button', textContent: `Open ${getRecipe(id).name}` });
    button.addEventListener('click', () => openRecipe(id));
    return button;
  }));
};
