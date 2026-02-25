import { Request, Response } from 'express';
import Order from '../models/OrderModel';
import ZaloAdmin from '../models/ZaloAdminModel';
import axios from 'axios';

// Store latest chat_ids for easy access
const recentChatIds: { chat_id: string; name: string; timestamp: Date }[] = [];

// Format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

// Send Zalo Bot message to a single user
// Using Zalo Bot Platform API: https://bot.zapps.me/docs/apis/sendMessage/
const sendZaloMessage = async (chatId: string, message: string): Promise<boolean> => {
  try {
    const botToken = process.env.ZALO_BOT_TOKEN;

    if (!botToken) {
      console.error('ZALO_BOT_TOKEN is not configured');
      return false;
    }

    const url = `https://bot-api.zaloplatforms.com/bot${botToken}/sendMessage`;

    const response = await axios.post(
      url,
      {
        chat_id: chatId,
        text: message,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );

    if (response.data.ok !== true) {
      console.error(`Zalo Bot API error for chat ${chatId}:`, response.data);
      return false;
    }

    console.log(`✅ Sent Zalo Bot message to chat ${chatId}`);
    return true;
  } catch (error: any) {
    console.error(`❌ Failed to send Zalo Bot message to chat ${chatId}:`, error.message);
    return false;
  }
};

// POST /internal/webhook/order-created
export const handleOrderCreated = async (req: Request, res: Response) => {
  try {
    // Verify webhook secret
    const webhookSecret = req.headers['x-webhook-secret'];
    const expectedSecret = process.env.WEBHOOK_SECRET || 'default-secret';

    if (webhookSecret !== expectedSecret) {
      console.error('Invalid webhook secret');
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const { order_id } = req.body;

    if (!order_id) {
      return res.status(400).json({
        success: false,
        message: 'Missing order_id',
      });
    }

    // Load order
    const order = await Order.findByPk(order_id);
    if (!order) {
      console.error(`Order ${order_id} not found`);
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Parse items
    let items: any[] = [];
    try {
      items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
    } catch (e) {
      items = [];
    }

    // Build message
    const itemsList = items
      .map((item: any) => `• ${item.name} x${item.quantity}`)
      .join('\n');

    const message = `🔔 ĐƠN HÀNG MỚI

📦 Mã đơn: #${order.id}
👤 Tên: ${order.customer_name}
📞 SĐT: ${order.phone}
📍 Địa chỉ: ${order.address}

🛒 Sản phẩm:
${itemsList}

💰 Tổng tiền: ${formatCurrency(Number(order.total_amount))}

⏰ Thời gian: ${new Date().toLocaleString('vi-VN')}`;

    // Load all Zalo admins
    const zaloAdmins = await ZaloAdmin.findAll();

    if (zaloAdmins.length === 0) {
      console.log('No Zalo admins configured, skipping notification');
      return res.status(200).json({
        success: true,
        message: 'No admins to notify',
      });
    }

    // Send message to all admins (parallel, non-blocking)
    const sendPromises = zaloAdmins.map((admin) =>
      sendZaloMessage(admin.chat_id, message)
    );

    // Wait for all messages but don't fail if some fail
    const results = await Promise.allSettled(sendPromises);
    const successCount = results.filter(
      (r) => r.status === 'fulfilled' && r.value === true
    ).length;

    console.log(`Sent Zalo notifications: ${successCount}/${zaloAdmins.length}`);

    return res.status(200).json({
      success: true,
      message: `Notified ${successCount} admins`,
    });
  } catch (error: any) {
    console.error('Webhook error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// POST /internal/webhook/zalo-bot - Receive messages from Zalo Bot
export const handleZaloBotWebhook = async (req: Request, res: Response) => {
  try {
    console.log('=== ZALO BOT WEBHOOK ===');
    console.log('Body:', JSON.stringify(req.body, null, 2));

    const { message, sender } = req.body;

    if (message && message.chat) {
      const chatId = message.chat.id;
      const senderName = sender?.name || 'Unknown';

      console.log(`📩 Message from ${senderName} (chat_id: ${chatId}): ${message.text}`);

      // Store chat_id
      recentChatIds.unshift({
        chat_id: chatId,
        name: senderName,
        timestamp: new Date(),
      });

      // Keep only last 10
      if (recentChatIds.length > 10) {
        recentChatIds.pop();
      }

      // Auto-reply
      const botToken = process.env.ZALO_BOT_TOKEN;
      if (botToken) {
        await axios.post(
          `https://bot-api.zaloplatforms.com/bot${botToken}/sendMessage`,
          {
            chat_id: chatId,
            text: `Xin chào ${senderName}! Cảm ơn bạn đã liên hệ với Gas Khánh Vân. Chúng tôi sẽ thông báo cho bạn khi có đơn hàng mới.`,
          }
        );
      }
    }

    return res.status(200).json({ ok: true });
  } catch (error: any) {
    console.error('Zalo Bot Webhook error:', error.message);
    return res.status(200).json({ ok: true }); // Always return 200 to Zalo
  }
};

// GET recent chat_ids (for testing)
export const getRecentChatIds = () => recentChatIds;
