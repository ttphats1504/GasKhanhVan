import { Request, Response } from 'express';
import { createHash, randomUUID } from 'node:crypto';
import Product from '../models/ProductModel';
import { sendShopEmail } from '../orderNotifications';

const clean = (value: unknown) => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';

export const sendContactRequest = async (req: Request, res: Response) => {
  try {
    const customer_name = clean(req.body?.customer_name);
    const phone = clean(req.body?.phone);
    const address = clean(req.body?.address);
    const cart = req.body?.items;
    if (!customer_name || customer_name.length > 255 || !address || address.length > 500 ||
        !/^\d{10,11}$/.test(phone) || !Array.isArray(cart) || !cart.length || cart.length > 100) {
      return res.status(400).json({ success: false, message: 'Vui lòng kiểm tra thông tin liên hệ và giỏ hàng.' });
    }

    const ids = new Set<number>();
    for (const item of cart) {
      const id = Number(item?.product_id);
      if (!['string', 'number'].includes(typeof item?.product_id) || !Number.isSafeInteger(id) ||
          id < 1 || ids.has(id) || !Number.isSafeInteger(item.quantity) || item.quantity < 1) {
        return res.status(400).json({ success: false, message: 'Sản phẩm hoặc số lượng không hợp lệ.' });
      }
      ids.add(id);
    }
    const products = await Product.findAll({
      where: { id: Array.from(ids) }, attributes: ['id', 'name', 'price', 'stock', 'image'],
    });
    const items = [];
    for (const item of cart) {
      const product = products.find(p => p.id === Number(item.product_id));
      if (!product || product.stock < item.quantity || Number(product.price) !== Number(item.price)) {
        return res.status(409).json({ success: false, message: 'Giá hoặc tồn kho đã thay đổi. Vui lòng xóa sản phẩm và thêm lại vào giỏ.' });
      }
      items.push({ product_id: product.id, name: product.name, image: product.image, quantity: item.quantity, price: Number(product.price) });
    }
    const total_amount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const contact = { customer_name, phone, address, total_amount };
    const token = req.body.request_token;
    // Reuse the same mail key on retry, but never for edited contact details or products.
    const nonce = typeof token === 'string' && /^[a-f0-9-]{36}$/i.test(token) ? token : randomUUID();
    const key = createHash('sha256').update(JSON.stringify([nonce, contact, items])).digest('hex');
    try {
      await sendShopEmail(contact, items, 'gkv-contact-' + key);
    } catch {
      return res.status(502).json({ success: false, message: 'Chưa thể xác nhận. Vui lòng thử lại.' });
    }
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ success: false, message: 'Chưa kiểm tra được giỏ hàng. Vui lòng thử lại.' });
  }
};
