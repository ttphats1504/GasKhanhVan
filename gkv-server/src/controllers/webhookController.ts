import { Request, Response } from 'express';
import Order from '../models/OrderModel';
import { notifyOrder } from '../orderNotifications';
import axios from 'axios';

// Store latest chat_ids for easy access
const recentChatIds: { chat_id: string; name: string; timestamp: Date }[] = [];

// POST /internal/webhook/order-created
export const handleOrderCreated = async (req: Request, res: Response) => {
  try {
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

    const sent = await notifyOrder(order);
    return res.status(sent ? 200 : 502).json({ success: sent > 0, sent });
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
