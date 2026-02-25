const axios = require('axios');

const BOT_TOKEN = '1393135839025222418:HBvhJewzzuDdbcpSdYSUxkPtgondMYZcvoqnuTilebUHseoMgjKSGmCNpfwozeGU';
const BASE_URL = `https://bot-api.zaloplatforms.com/bot${BOT_TOKEN}`;

// Format currency
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

async function getMe() {
  try {
    const response = await axios.post(`${BASE_URL}/getMe`);
    console.log('=== GET ME ===');
    console.log(JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('getMe error:', error.response?.data || error.message);
  }
}

async function getUpdates() {
  try {
    // Use short polling with timeout parameter
    const response = await axios.post(`${BASE_URL}/getUpdates`, {
      timeout: 1, // short polling
      limit: 10
    }, { timeout: 15000 });
    console.log('=== GET UPDATES ===');
    console.log(JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('getUpdates error:', error.response?.data || error.message);
    return null;
  }
}

async function sendMessage(chatId, text) {
  try {
    const response = await axios.post(`${BASE_URL}/sendMessage`, {
      chat_id: chatId,
      text: text,
    });
    console.log('=== SEND MESSAGE ===');
    console.log(JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('sendMessage error:', error.response?.data || error.message);
  }
}

// Mock order data
function createMockOrderMessage() {
  const mockOrder = {
    id: 1001,
    customer_name: 'Nguyễn Văn Test',
    phone: '0901234567',
    address: '123 Nguyễn Văn Linh, Phường Tân Phong, Quận 7, TP.HCM',
    items: [
      { name: 'Bình Gas Petrolimex 12kg', quantity: 2, price: 420000 },
      { name: 'Van Gas an toàn', quantity: 1, price: 85000 },
    ],
    total_amount: 925000,
  };

  const itemsList = mockOrder.items
    .map((item) => `• ${item.name} x${item.quantity}`)
    .join('\n');

  return `🔔 ĐƠN HÀNG MỚI

📦 Mã đơn: #${mockOrder.id}
👤 Tên: ${mockOrder.customer_name}
📞 SĐT: ${mockOrder.phone}
📍 Địa chỉ: ${mockOrder.address}

🛒 Sản phẩm:
${itemsList}

💰 Tổng tiền: ${formatCurrency(mockOrder.total_amount)}

⏰ Thời gian: ${new Date().toLocaleString('vi-VN')}`;
}

async function getWebhookInfo() {
  try {
    const response = await axios.post(`${BASE_URL}/getWebhookInfo`);
    console.log('=== WEBHOOK INFO ===');
    console.log(JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('getWebhookInfo error:', error.response?.data || error.message);
    return null;
  }
}

async function setWebhook(url) {
  try {
    const webhookUrl = `${url}/internal/webhook/zalo-bot`;
    const secretToken = 'gkv-zalo-bot-secret-2025';
    console.log(`Setting webhook to: ${webhookUrl}`);
    const response = await axios.post(`${BASE_URL}/setWebhook`, {
      url: webhookUrl,
      secret_token: secretToken,
    });
    console.log('=== SET WEBHOOK ===');
    console.log(JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('setWebhook error:', error.response?.data || error.message);
    return null;
  }
}

async function deleteWebhook() {
  try {
    const response = await axios.post(`${BASE_URL}/deleteWebhook`);
    console.log('=== DELETE WEBHOOK ===');
    console.log(JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('deleteWebhook error:', error.response?.data || error.message);
    return null;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  console.log('=== ZALO BOT TEST ===\n');

  // Test getMe first
  const me = await getMe();
  if (!me?.ok) {
    console.log('❌ Bot token invalid!');
    return;
  }

  // Check webhook info
  await getWebhookInfo();

  // Command: send <chat_id>
  if (command === 'send' && args[1]) {
    const chatId = args[1];
    console.log(`\n📤 Sending mock order to chat_id: ${chatId}\n`);
    const message = createMockOrderMessage();
    console.log('Message:\n' + message + '\n');
    const result = await sendMessage(chatId, message);
    if (result?.ok) {
      console.log('✅ Gửi thành công!');
    }
    return;
  }

  // Command: test <chat_id> - send simple test message
  if (command === 'test' && args[1]) {
    const chatId = args[1];
    console.log(`\n📤 Sending test message to chat_id: ${chatId}\n`);
    const result = await sendMessage(chatId, '🔔 Test từ Bot Gas Khánh Vân!');
    if (result?.ok) {
      console.log('✅ Gửi thành công!');
    }
    return;
  }

  // Command: webhook <ngrok_url> - Set webhook
  if (command === 'webhook' && args[1]) {
    await setWebhook(args[1]);
    return;
  }

  // Command: delete-webhook - Delete webhook
  if (command === 'delete-webhook') {
    await deleteWebhook();
    return;
  }

  // Default: show help
  console.log('\n📋 Cách sử dụng:');
  console.log('  node test-zalo-bot.js send <chat_id>     - Gửi mock order');
  console.log('  node test-zalo-bot.js test <chat_id>     - Gửi test message');
  console.log('  node test-zalo-bot.js webhook <url>      - Đăng ký webhook URL');
  console.log('  node test-zalo-bot.js delete-webhook     - Xóa webhook');
  console.log('\n💡 Để setup webhook và lấy chat_id:');
  console.log('  1. Chạy: ngrok http 3001');
  console.log('  2. Copy URL ngrok (vd: https://xxxx.ngrok.io)');
  console.log('  3. Chạy: node test-zalo-bot.js webhook https://xxxx.ngrok.io');
  console.log('  4. Nhắn tin cho Bot trên Zalo');
  console.log('  5. Xem log server để lấy chat_id');
}

main();

