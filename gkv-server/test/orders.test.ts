import app from '../index';
import request from 'supertest';
import axios from 'axios';
import Order from '../src/models/OrderModel';
import Product from '../src/models/ProductModel';

jest.mock('axios');
jest.mock('../src/models/ProductModel', () => ({ findAll: jest.fn() }));
jest.mock('../src/models/OrderModel', () => ({ create: jest.fn() }));
jest.mock('../src/models/ZaloAdminModel', () => ({}));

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
  (Order.create as jest.Mock).mockImplementation(() => { throw new Error('Unexpected order creation'); });
  jest.mocked(axios.post).mockResolvedValue({ data: { ok: true } });
});

test('the previous public endpoint cannot create an order', async () => {
  await request(app).post('/api/orders').send(body).expect(401);
  expect(Order.create).not.toHaveBeenCalled();
  expect(axios.post).not.toHaveBeenCalled();
});

test.each([{quantity: 0}, {quantity: 3}, {price: 1}])('rejects invalid cart %j', async change => {
  const response = await request(app).post('/api/contact-requests').send({...body, items: [{...item, ...change}]});
  expect([400, 409]).toContain(response.status);
  expect(Order.create).not.toHaveBeenCalled();
  expect(axios.post).not.toHaveBeenCalled();
});

test('protects customer data and notification recipients', async () => {
  await request(app).get('/api/orders').expect(401);
  await request(app).post('/internal/webhook/add-admin').send({chat_id: '1'}).expect(401);
});

test('sends a contact request only to the shop without creating an order', async () => {
  // Even if a legacy bot is configured, this endpoint only sends mail.
  process.env.RESEND_API_KEY = 'test-key';
  process.env.RESEND_FROM = 'orders@example.com';
  process.env.ORDER_EMAIL_TO = 'shop@example.com';
  jest.mocked(axios.post).mockResolvedValueOnce({data: {id: 'email-id'}});
  const response = await request(app).post('/api/contact-requests').send({...body, email: 'other@example.com', items: [{...item, image: 'https://example.com/wrong.jpg'}]}).expect(200);
  expect(response.body).toEqual({ success: true });
  expect(Order.create).not.toHaveBeenCalled();
  expect(axios.post).toHaveBeenCalledTimes(1);
  const { html } = jest.mocked(axios.post).mock.calls[0][1] as { html: string };
  const contact = html.split('<h2')[0];
  expect(contact).toContain('Khách hàng');
  expect(contact).toContain('Số điện thoại');
  expect(contact).toContain('Địa chỉ');
  expect(contact).toContain('>' + body.customer_name + '</h1>');
  expect(contact).toContain('href="tel:' + body.phone + '"');
  expect(contact).toContain('>' + body.phone + '</a>');
  expect(contact).toContain('href="sms:' + body.phone + '"');
  expect(contact).toContain(body.address);
  expect(contact).toContain('query=' + encodeURIComponent(body.address));
  expect(axios.post).toHaveBeenCalledWith('https://api.resend.com/emails', {
    from: 'orders@example.com', to: ['shop@example.com'],
    subject: expect.stringContaining('Yêu cầu liên hệ đặt hàng'),
    html: expect.stringContaining('src="https://res.cloudinary.com/shop/gas.jpg"'),
    text: expect.stringContaining('Gas × 2'),
  }, expect.objectContaining({ headers: {
    Authorization: 'Bearer test-key', 'Idempotency-Key': expect.stringMatching(/^gkv-contact-/),
  }}));
});

test('missing email configuration never sends to an alternate chat', async () => {
  process.env.ORDER_CHANNEL = 'resend';
  delete process.env.RESEND_API_KEY;
  await request(app).post('/api/contact-requests').send(body).expect(502);
  expect(axios.post).not.toHaveBeenCalled();
});

test('retry uses the same key and a missing provider receipt is a failure', async () => {
  Object.assign(process.env, { RESEND_API_KEY: 'test', RESEND_FROM: 'a@example.com', ORDER_EMAIL_TO: 'b@example.com' });
  const payload = { ...body, request_token: '46cac9a4-8924-45c7-ba67-8628aa556b68' };
  jest.mocked(axios.post).mockResolvedValueOnce({ data: {} }).mockResolvedValueOnce({ data: { id: 'received' } });
  await request(app).post('/api/contact-requests').send(payload).expect(502);
  await request(app).post('/api/contact-requests').send(payload).expect(200);
  expect(jest.mocked(axios.post).mock.calls[0]).toEqual(jest.mocked(axios.post).mock.calls[1]);
  expect(Order.create).not.toHaveBeenCalled();
});
