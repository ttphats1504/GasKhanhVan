import express from 'express';
import request from 'supertest';
import axios from 'axios';
import Order from '../src/models/OrderModel';
import Product from '../src/models/ProductModel';
import router from '../src/routers/orderRoutes';
import webhooks from '../src/routers/webhookRoutes';

jest.mock('axios');
jest.mock('../src/models/ProductModel', () => ({ findAll: jest.fn() }));
jest.mock('../src/models/OrderModel', () => ({ create: jest.fn() }));
jest.mock('../src/models/ZaloAdminModel', () => ({}));

const app = express().use(express.json()).use('/orders', router).use('/hook', webhooks);
const item = { product_id: '7', name: 'fake', price: 400000, quantity: 2 };
const body = { customer_name: 'Test', phone: '0900000000', address: 'Test address', items: [item] };

beforeEach(() => {
  jest.clearAllMocks();
  Object.assign(process.env, {
    WEBHOOK_SECRET: 'test-secret', ORDER_CHANNEL: 'telegram',
    TELEGRAM_BOT_TOKEN: 'test', TELEGRAM_CHAT_ID: '123',
    ZALO_BOT_TOKEN: 'test', ZALO_CHAT_ID: '456',
  });
  (Product.findAll as jest.Mock).mockResolvedValue([{ id: 7, price: '400000.00', name: 'Gas', stock: 2, image: 'https://res.cloudinary.com/shop/gas.jpg' }]);
  (Order.create as jest.Mock).mockImplementation(data => ({ ...data, id: 42 }));
  jest.mocked(axios.post).mockResolvedValue({ data: { ok: true } });
});

test.each([['telegram', 'api.telegram.org', '123'], ['zalo', 'bot-api.zaloplatforms.com', '456']])(
  'stores catalog values and sends one %s notification', async (channel, host, chat) => {
    process.env.ORDER_CHANNEL = channel;
    const response = await request(app).post('/orders').send(body).expect(201);
    expect(response.body.data).toEqual({ order_id: 42, total_amount: 800000, notification_sent: true });
    expect(axios.post).toHaveBeenCalledTimes(1);
    const [url, payload] = jest.mocked(axios.post).mock.calls[0];
    expect(url).toBe('https://' + host + '/bottest/sendMessage');
    expect(payload).toMatchObject({ chat_id: chat, text: expect.stringContaining('Gas × 2') });
    for (const value of ['#42', body.phone, body.address, '800.000']) {
      expect((payload as {text: string}).text).toContain(value);
    }
  }
);

test.each([{quantity: 0}, {quantity: 3}, {price: 1}])('rejects invalid cart %j', async change => {
  const response = await request(app).post('/orders').send({...body, items: [{...item, ...change}]});
  expect([400, 409]).toContain(response.status);
  expect(Order.create).not.toHaveBeenCalled();
  expect(axios.post).not.toHaveBeenCalled();
});

test('bot failure leaves the saved order successful', async () => {
  jest.mocked(axios.post).mockRejectedValueOnce(new Error('timeout'));
  await request(app).post('/orders').send(body).expect(201);
  expect(Order.create).toHaveBeenCalledTimes(1);
});

test('protects customer data and notification recipients', async () => {
  await request(app).get('/orders').expect(401);
  await request(app).post('/hook/add-admin').send({chat_id: '1'}).expect(401);
});

test('defaults to Resend and sends the saved order to the shop only', async () => {
  delete process.env.ORDER_CHANNEL;
  process.env.RESEND_API_KEY = 'test-key';
  process.env.RESEND_FROM = 'orders@example.com';
  process.env.ORDER_EMAIL_TO = 'shop@example.com';
  jest.mocked(axios.post).mockResolvedValueOnce({data: {id: 'email-id'}});
  await request(app).post('/orders').send({...body, email: 'other@example.com', items: [{...item, image: 'https://example.com/wrong.jpg'}]}).expect(201);
  expect(axios.post).toHaveBeenCalledTimes(1);
  const { html } = jest.mocked(axios.post).mock.calls[0][1] as { html: string };
  const contact = html.split('<h2')[0];
  expect(contact).toContain('Người nhận');
  expect(contact).toContain('Số điện thoại');
  expect(contact).toContain('Địa chỉ giao');
  expect(contact).toContain('>' + body.customer_name + '</h1>');
  expect(contact).toContain('href="tel:' + body.phone + '"');
  expect(contact).toContain('>' + body.phone + '</a>');
  expect(contact).toContain('href="sms:' + body.phone + '"');
  expect(contact).toContain(body.address);
  expect(contact).toContain('query=' + encodeURIComponent(body.address));
  expect(axios.post).toHaveBeenCalledWith('https://api.resend.com/emails', {
    from: 'orders@example.com', to: ['shop@example.com'],
    subject: expect.stringContaining('#42'),
    html: expect.stringContaining('src="https://res.cloudinary.com/shop/gas.jpg"'),
    text: expect.stringContaining('Gas × 2'),
  }, expect.objectContaining({ headers: {
    Authorization: 'Bearer test-key', 'Idempotency-Key': 'gkv-order-42',
  }}));
});

test('missing email configuration never sends to an alternate chat', async () => {
  process.env.ORDER_CHANNEL = 'resend';
  delete process.env.RESEND_API_KEY;
  await request(app).post('/orders').send(body).expect(201);
  expect(axios.post).not.toHaveBeenCalled();
});
