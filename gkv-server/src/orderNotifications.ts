import { renderOrderEmail, type ShopMessage, type OrderLine } from './orderEmail';
import axios from 'axios';
import Order from './models/OrderModel';
import ZaloAdmin from './models/ZaloAdminModel';

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

function messageLines(order: ShopMessage, items: OrderLine[]) {
  return [
    order.id === undefined ? 'Yêu cầu liên hệ đặt hàng' : 'ĐƠN HÀNG MỚI #' + order.id,
    'Khách hàng: ' + order.customer_name,
    'Điện thoại: ' + order.phone,
    'Địa chỉ: ' + order.address,
    ...items.map(item => '• ' + item.name + ' × ' + item.quantity + ' — ' + currency.format(item.price * item.quantity)),
    (order.id === undefined ? 'Tạm tính: ' : 'Tổng tiền: ') + currency.format(Number(order.total_amount)),
  ];
}

export async function sendShopEmail(order: ShopMessage, items: OrderLine[], key: string) {
  const lines = messageLines(order, items);
  const { RESEND_API_KEY, RESEND_FROM, ORDER_EMAIL_TO } = process.env;
  if (!RESEND_API_KEY || !RESEND_FROM || !ORDER_EMAIL_TO) {
    throw new Error('Missing email configuration');
  }
  const response = await axios.post('https://api.resend.com/emails', {
    from: RESEND_FROM,
    to: [ORDER_EMAIL_TO],
    subject: 'Gas Khánh Vân | ' + lines[0],
    html: renderOrderEmail(order, items),
    text: lines.join('\n'),
  }, {
    headers: {
      Authorization: 'Bearer ' + RESEND_API_KEY,
      'Idempotency-Key': key,
    },
    timeout: 5000,
    maxRedirects: 0,
  });
  if (!response.data?.id) throw new Error('Missing email ID');
}

export async function notifyOrder(order: Order): Promise<number> {
  try {
    const items: OrderLine[] =
      typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
    const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, ZALO_BOT_TOKEN, ZALO_CHAT_ID } = process.env;
    const channel = process.env.ORDER_CHANNEL || 'resend';
    if (channel === 'resend') {
      await sendShopEmail(order, items, 'gkv-order-' + order.id);
      return 1;
    }

    const token = channel === 'telegram' ? TELEGRAM_BOT_TOKEN : ZALO_BOT_TOKEN;
    const host = channel === 'telegram' ? 'api.telegram.org' : 'bot-api.zaloplatforms.com';
    if (!token || !['telegram', 'zalo'].includes(channel)) throw new Error('Invalid bot configuration');
    const chats = channel === 'telegram' ? [TELEGRAM_CHAT_ID] :
      ZALO_CHAT_ID ? [ZALO_CHAT_ID] : (await ZaloAdmin.findAll()).map(admin => admin.chat_id);

    const lines = messageLines(order, items);
    const messages = [''];
    for (const line of lines) {
      if (messages[messages.length - 1].length + line.length >= 1900) {
        messages.push('Đơn #' + order.id + ' (tiếp)');
      }
      const i = messages.length - 1;
      messages[i] += (messages[i] ? '\n' : '') + line;
    }

    const results = await Promise.allSettled(chats.map(async chat_id => {
      if (!chat_id) throw new Error('Missing chat ID');
      for (const text of messages) {
        const response = await axios.post('https://' + host + '/bot' + token + '/sendMessage',
          { chat_id, text }, { timeout: 5000, maxRedirects: 0 });
        if (response.data.ok !== true) throw new Error('Message rejected');
      }
    }));
    const sent = results.filter(result => result.status === 'fulfilled').length;
    if (!sent || sent < chats.length) console.warn('Order notification incomplete', order.id, channel, sent, chats.length);
    return sent;
  } catch {
    // HTTP errors can include credentials and customer details.
    console.error('Order notification failed', order.id);
    return 0;
  }
}
