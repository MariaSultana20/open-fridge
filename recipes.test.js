const test = require('node:test');
const assert = require('node:assert/strict');
const { RECIPES, normalise, findRecipes, findSwap } = require('./recipes.js');

test('the names visitors type match the recipe names', () => {
  for (const [typed, name] of [['Eggs', 'egg'], ['cherry tomatoes', 'tomato'], ['spaghetti', 'pasta'], ['oats', 'oats'], ['tinned chickpeas', 'chickpea']]) {
    assert.equal(normalise(typed), name);
  }
});
test('milk is not taken for coconut milk', () => assert.equal(findRecipes({ ingredients: ['milk'] }).length, 0));
test('a complete match comes first', () => {
  const [best] = findRecipes({ ingredients: ['bananas', 'eggs', 'oats', 'rice'] });
  assert.equal(best.recipe.id, 'banana-pancakes');
  assert.deepEqual(best.missing, []);
});
test('time and diet narrow the list', () => {
  assert.deepEqual(findRecipes({ maxMinutes: 19, diet: 'vegan' }).map(({ recipe }) => recipe.id), ['bean-tacos']);
});
test('swaps answer plurals, and unknown names give nothing', () => {
  assert.match(findSwap('eggs'), /flaxseed/);
  assert.equal(findSwap('constructor'), undefined);
});
test('every ingredient name finds its own recipe', () => {
  for (const { ingredients } of RECIPES) for (const name of Object.keys(ingredients)) assert.equal(normalise(name), name);
});
test('eggs and bread are enough for the bread omelette', () => {
  const [best] = findRecipes({ ingredients: ['eggs', 'bread'] });
  assert.equal(best.recipe.id, 'bread-omelette');
  assert.deepEqual(best.missing, []);
});
