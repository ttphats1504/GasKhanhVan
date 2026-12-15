import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import cart, { addToCart, clearCart } from './src/redux/slices/cartSlice.ts';
import { submitOrder } from './src/apis/submitOrder.ts';

const server = createRequire(new URL('../gkv-server/package.json', import.meta.url));
const express = server('express');

// Run after building gkv-server. No database or external messages.
test('cart → checkout → saved order → shop email', async t => {
  const orders = [];
  const mail = [];
  const product = { id: 7, name: 'Gas 12kg', price: 400000, stock: 2, image: 'https://example.com/gas.png' };
  for (const [name, model] of Object.entries({
    Product: { findAll: async () => [product] },
    Order: { create: async data => { orders.push(data); return { ...data, id: orders.length }; } },
    ZaloAdmin: {},
  })) {
    const path = server.resolve('./dist/src/models/' + name + 'Model');
    server.cache[path] = { loaded: true, exports: model };
  }
  t.mock.method(server('axios'), 'post', async (url, message) => {
    mail.push({ url, message });
    if (mail.length > 1) throw new Error('Resend offline');
    return { data: { id: 'mock-email' } };
  });
  Object.assign(process.env, {
    ORDER_CHANNEL: 'resend', RESEND_API_KEY: 'test',
    RESEND_FROM: 'orders@example.com', ORDER_EMAIL_TO: 'shop@example.com',
  });
  const app = express().use(express.json()).use('/api/orders', server('./dist/src/routers/orderRoutes').default);
  const listener = app.listen(0, '127.0.0.1');
  t.after(() => listener.close());
  await new Promise(resolve => listener.once('listening', resolve));
  process.env.NEXT_PUBLIC_ORDER_API_URL = 'http://127.0.0.1:' + listener.address().port;

  const customer = { customer_name: 'Mai', phone: '0900000000', address: 'Quận 7' };
  const line = { product_id: '7', name: 'Cart name', quantity: 1, price: 400000 };
  let state = cart(undefined, addToCart(line));
  state = cart(state, addToCart(line));
  await assert.rejects(submitOrder(customer, [{ ...line, price: 1 }]));
  assert.equal(orders.length, 0);
  assert.equal(mail.length, 0);
  assert.equal(state.totalQuantity, 2);

  const result = await submitOrder(customer, state.items);
  assert.deepEqual(result, { id: 1, needsCall: false });
  assert.equal(orders[0].total_amount, state.totalAmount);
  assert.equal(mail.length, 1);
  assert.equal(mail[0].url, 'https://api.resend.com/emails');
  assert.deepEqual(mail[0].message.to, ['shop@example.com']);
  for (const text of [customer.customer_name, 'tel:' + customer.phone, customer.address,
    product.name, product.image, '2 ×', '800.000']) {
    assert.ok(mail[0].message.html.includes(text), text);
  }
  state = cart(state, clearCart());
  assert.equal(state.items.length, 0);
  assert.deepEqual(await submitOrder(customer, [line]), { id: 2, needsCall: true });
  assert.equal(orders.length, 2);
});
