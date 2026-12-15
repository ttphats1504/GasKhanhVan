import { renderOrderEmail, type OrderLine } from './orderEmail';
import axios from 'axios';
import Order from './models/OrderModel';
import ZaloAdmin from './models/ZaloAdminModel';

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

export async function notifyOrder(order: Order): Promise<number> {
  try {
    const items: OrderLine[] =
      typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
    const lines = [
      'ĐƠN HÀNG MỚI #' + order.id,
      'Khách hàng: ' + order.customer_name,
      'Điện thoại: ' + order.phone,
      'Giao đến: ' + order.address,
      ...items.map(item => '• ' + item.name + ' × ' + item.quantity + ' — ' + currency.format(item.price * item.quantity)),
      'Tổng tiền: ' + currency.format(Number(order.total_amount)),
    ];

    const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, ZALO_BOT_TOKEN, ZALO_CHAT_ID } = process.env;
    const channel = process.env.ORDER_CHANNEL || 'resend';
    if (channel === 'resend') {
      const { RESEND_API_KEY, RESEND_FROM, ORDER_EMAIL_TO } = process.env;
      if (!RESEND_API_KEY || !RESEND_FROM || !ORDER_EMAIL_TO) {
        console.error('Missing RESEND_API_KEY, RESEND_FROM or ORDER_EMAIL_TO for order', order.id);
        return 0;
      }
      const response = await axios.post('https://api.resend.com/emails', {
        from: RESEND_FROM,
        to: [ORDER_EMAIL_TO],
        subject: 'Gas Khánh Vân | Đơn hàng mới #' + order.id,
        html: renderOrderEmail(order, items),
        text: lines.join('\n'),
      }, {
        headers: {
          Authorization: 'Bearer ' + RESEND_API_KEY,
          'Idempotency-Key': 'gkv-order-' + order.id,
        },
        timeout: 5000,
        maxRedirects: 0,
      });
      if (!response.data?.id) throw new Error('Missing email ID');
      return 1;
    }

    const token = channel === 'telegram' ? TELEGRAM_BOT_TOKEN : ZALO_BOT_TOKEN;
    const host = channel === 'telegram' ? 'api.telegram.org' : 'bot-api.zaloplatforms.com';
    if (!token || !['telegram', 'zalo'].includes(channel)) throw new Error('Invalid bot configuration');
    const chats = channel === 'telegram' ? [TELEGRAM_CHAT_ID] :
      ZALO_CHAT_ID ? [ZALO_CHAT_ID] : (await ZaloAdmin.findAll()).map(admin => admin.chat_id);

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
