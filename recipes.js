// The recipes, and the lookups that both the page and the chat use.
// Salt, pepper, oil and water are assumed to be in every kitchen.
(function (root) {
  const RECIPES = [
    { id: 'tomato-pasta', name: 'Tomato garlic pasta', minutes: 20, serves: 2, diet: ['vegetarian', 'vegan'],
      ingredients: { pasta: '200 g', tomato: '400 g, chopped', garlic: '3 cloves', basil: 'a handful' },
      steps: ['Boil the pasta in salted water.', 'Soften the sliced garlic in oil over low heat.', 'Add the tomatoes and simmer for 10 minutes.', 'Toss with the drained pasta and the basil.'] },
    { id: 'veg-omelette', name: 'Spinach and cheese omelette', minutes: 10, serves: 1, diet: ['vegetarian'],
      ingredients: { egg: '3', spinach: '2 handfuls', cheese: '40 g, grated' },
      steps: ['Wilt the spinach in a little oil, then set it aside.', 'Beat the eggs and pour them into the hot pan.', 'When the eggs are almost set, add the spinach and cheese.', 'Fold, wait one minute and serve.'] },
    { id: 'bread-omelette', name: 'Bread omelette', minutes: 10, serves: 1, diet: ['vegetarian'],
      ingredients: { egg: '2', bread: '2 slices' },
      steps: ['Crack the eggs into a wide bowl and beat them with salt and a pinch of your favourite spice.', 'Soak the bread in the egg, turning it so both sides are coated.', 'Heat a little butter or oil in a pan over medium heat.', 'Fry the bread until the egg is set and both sides are golden.'] },
    { id: 'chickpea-curry', name: 'Chickpea coconut curry', minutes: 30, serves: 4, diet: ['vegetarian', 'vegan'],
      ingredients: { chickpea: '2 tins, drained', 'coconut milk': '400 ml', onion: '1', garlic: '2 cloves', 'curry powder': '2 tbsp', spinach: '3 handfuls' },
      steps: ['Fry the chopped onion until golden.', 'Stir in the garlic and curry powder for one minute.', 'Add the chickpeas and coconut milk and simmer for 15 minutes.', 'Stir in the spinach until it wilts.'] },
    { id: 'fried-rice', name: 'Egg fried rice', minutes: 15, serves: 2, diet: ['vegetarian'],
      ingredients: { rice: '300 g, cooked and chilled', egg: '2', carrot: '1, diced small', onion: '1', 'soy sauce': '2 tbsp' },
      steps: ['Fry the onion and carrot over high heat for 4 minutes.', 'Push them aside and scramble the eggs in the gap.', 'Add the rice and fry until steaming hot.', 'Season with the soy sauce.'] },
    { id: 'lentil-soup', name: 'Red lentil soup', minutes: 35, serves: 4, diet: ['vegetarian', 'vegan'],
      ingredients: { lentil: '250 g red lentils', carrot: '2', onion: '1', garlic: '2 cloves', cumin: '2 tsp', lemon: '1' },
      steps: ['Soften the chopped onion and carrot for 8 minutes.', 'Add the garlic and cumin for one minute.', 'Add the rinsed lentils and 1.2 litres of water and simmer for 20 minutes.', 'Blend if you like, then add lemon juice.'] },
    { id: 'chicken-traybake', name: 'Lemon chicken and potatoes', minutes: 55, serves: 4, diet: [],
      ingredients: { chicken: '8 thighs, bone in', potato: '800 g, in small chunks', lemon: '1', garlic: '5 cloves' },
      steps: ['Heat the oven to 200°C.', 'Toss everything with oil, salt and lemon juice in a large tray.', 'Roast for 45 minutes, turning the potatoes once.', 'Check that the chicken is cooked through, 74°C in the thickest part.'] },
    { id: 'banana-pancakes', name: 'Banana oat pancakes', minutes: 15, serves: 2, diet: ['vegetarian'],
      ingredients: { banana: '2, ripe', egg: '2', oats: '80 g' },
      steps: ['Mash the bananas and mix in the eggs and oats.', 'Rest the batter for 5 minutes.', 'Fry small spoonfuls for 2 minutes on each side.'] },
    { id: 'bean-tacos', name: 'Black bean tacos', minutes: 15, serves: 2, diet: ['vegetarian', 'vegan'],
      ingredients: { 'black bean': '1 tin, drained', tortilla: '6 small', avocado: '1', tomato: '2', cumin: '1 tsp', lime: '1' },
      steps: ['Warm the beans with the cumin and a splash of water.', 'Mash about half of them.', 'Toast the tortillas in a dry pan.', 'Fill with the beans, tomato, avocado and lime juice.'] },
  ];

  const SWAPS = {
    egg: 'In the pancakes, 1 tbsp ground flaxseed with 3 tbsp water per egg; they will be softer. No good swap in the omelettes.',
    cheese: 'Feta, or a dairy-free cheese that melts.',
    basil: 'Parsley, or 1 tsp dried oregano added with the tomatoes.',
    spinach: 'Kale or chard, cooked a few minutes longer.',
    'coconut milk': 'Single cream or plain yoghurt, stirred in off the heat. Neither is vegan.',
    'soy sauce': 'Tamari, which is usually gluten-free; check the label.',
    lemon: 'Lime, or 1 tbsp of white wine vinegar.',
    lime: 'Lemon.',
    chickpea: 'White beans or cooked lentils.',
    'black bean': 'Kidney or pinto beans.',
    chicken: 'Firm tofu, roasted for about 30 minutes, with the potatoes started first.',
    onion: 'Leek or shallots.',
    tortilla: 'Flatbread, or serve it all over rice.',
  };

  const ALIASES = { spaghetti: 'pasta', penne: 'pasta', macaroni: 'pasta', cheddar: 'cheese', parmesan: 'cheese',
    oat: 'oats', 'garbanzo bean': 'chickpea', 'chicken thigh': 'chicken', 'garlic clove': 'garlic', wrap: 'tortilla' };
  const DESCRIBING = new Set(['fresh', 'cherry', 'plum', 'red', 'white', 'brown', 'yellow', 'tinned', 'canned', 'chopped',
    'cooked', 'leftover', 'ripe', 'baby', 'large', 'small', 'grated', 'dried', 'a', 'an', 'some', 'of']);

  const singular = (word) => word.replace(/(tomato|potato)es$/, '$1').replace(/([^s])s$/, '$1');

  function normalise(text) {
    const words = String(text).toLowerCase().trim().split(/\s+/).filter((word) => !DESCRIBING.has(word)).map(singular);
    const name = words.join(' ');
    return Object.hasOwn(ALIASES, name) ? ALIASES[name] : name;
  }

  // Recipes that use at least one of the ingredients, fewest missing first. No ingredients: every recipe.
  function findRecipes({ ingredients = [], maxMinutes, diet } = {}) {
    const have = new Set(ingredients.map(normalise).filter(Boolean));
    return RECIPES
      .filter((recipe) => (!maxMinutes || recipe.minutes <= maxMinutes) && (!diet || recipe.diet.includes(diet)))
      .map((recipe) => {
        const needed = Object.keys(recipe.ingredients);
        return { recipe, matched: needed.filter((item) => have.has(item)), missing: needed.filter((item) => !have.has(item)) };
      })
      .filter(({ matched }) => have.size === 0 || matched.length > 0)
      .sort((a, b) => a.missing.length - b.missing.length || b.matched.length - a.matched.length);
  }

  const getRecipe = (id) => RECIPES.find((recipe) => recipe.id === id);

  function findSwap(ingredient) {
    const name = normalise(ingredient);
    return Object.hasOwn(SWAPS, name) ? SWAPS[name] : undefined;
  }

  const api = { RECIPES, normalise, findRecipes, getRecipe, findSwap };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Kitchen = api;
})(globalThis);
