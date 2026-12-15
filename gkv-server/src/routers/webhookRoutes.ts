import { requireOrderSecret } from './requireOrderSecret';
import express from 'express';
import { handleOrderCreated, handleZaloBotWebhook, getRecentChatIds } from '../controllers/webhookController';
import ZaloAdmin from '../models/ZaloAdminModel';
import axios from 'axios';

const router = express.Router();

// POST /internal/webhook/order-created
router.post('/order-created', requireOrderSecret, handleOrderCreated);

// POST /internal/webhook/zalo-bot - Receive messages from Zalo Bot
router.post('/zalo-bot', handleZaloBotWebhook);

router.use(requireOrderSecret);

// GET /internal/webhook/recent-chats - Get recent chat_ids for testing
router.get('/recent-chats', (req, res) => {
  res.json({ chats: getRecentChatIds() });
});

// POST /internal/webhook/test-send - Test send message to a chat_id
router.post('/test-send', async (req, res) => {
  const { chat_id, message } = req.body;
  const botToken = process.env.ZALO_BOT_TOKEN;

  if (!botToken) {
    return res.status(500).json({ error: 'ZALO_BOT_TOKEN not configured' });
  }

  try {
    const response = await axios.post(
      `https://bot-api.zaloplatforms.com/bot${botToken}/sendMessage`,
      { chat_id, text: message }
    );
    res.json(response.data);
  } catch (error: any) {
    res.status(500).json({ error: error.response?.data || error.message });
  }
});

// POST /internal/webhook/add-admin - Add chat_id as admin
router.post('/add-admin', async (req, res) => {
  const { chat_id, name } = req.body;

  try {
    const [admin, created] = await ZaloAdmin.findOrCreate({
      where: { chat_id },
      defaults: { chat_id, name: name || 'Admin' },
    });

    res.json({
      success: true,
      created,
      admin,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

