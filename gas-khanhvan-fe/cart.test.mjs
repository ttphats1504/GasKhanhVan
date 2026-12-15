import assert from 'node:assert/strict';
import test from 'node:test';
import reducer, {addToCart, hydrateCart, clearCart, decreaseQuantity, increaseQuantity, removeFromCart} from './src/redux/slices/cartSlice.ts';

test('cart quantities, stock limit, totals and persistence', () => {
  globalThis.window = {};
  let saved;
  globalThis.localStorage = {setItem: (_, value) => saved = value, getItem: () => saved};
  let state;
  const run = action => { state = reducer(state, action); };
  const item = {product_id: '1', price: 400000, name: 'Gas', stock: 2, quantity: 1};
  run(addToCart(item));
  run(addToCart(item));
  run(increaseQuantity('1'));
  assert.equal(state.totalAmount, 800000);
  state = undefined;
  run(hydrateCart());
  assert.equal(state.totalQuantity, 2);
  run(decreaseQuantity('1'));
  assert.equal(state.totalAmount, 400000);
  run(removeFromCart('1'));
  assert.equal(state.totalQuantity, 0);
  run(addToCart(item));
  run(clearCart());
  assert.equal(state.totalAmount, 0);
});
