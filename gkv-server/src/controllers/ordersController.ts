import { Request, Response } from 'express';
import Order from '../models/OrderModel';
import Product from '../models/ProductModel';
import { notifyOrder } from '../orderNotifications';

const clean = (value: unknown) => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';

export const createOrder = async (req: Request, res: Response) => {
  try {
    const customer_name = clean(req.body?.customer_name);
    const phone = clean(req.body?.phone);
    const address = clean(req.body?.address);
    const cart = req.body?.items;
    if (!customer_name || customer_name.length > 255 || !address || address.length > 500 ||
        !/^\d{10,11}$/.test(phone) || !Array.isArray(cart) || !cart.length || cart.length > 100) {
      return res.status(400).json({ success: false, message: 'Vui lòng kiểm tra thông tin giao hàng và giỏ hàng.' });
    }

    const ids = new Set<number>();
    for (const item of cart) {
      const id = Number(item?.product_id);
      if (!['string', 'number'].includes(typeof item?.product_id) || !Number.isSafeInteger(id) ||
          id < 1 || ids.has(id) || !Number.isInteger(item.quantity) || item.quantity < 1) {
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

    // Create order
    const order = await Order.create({
      customer_name,
      phone,
      address,
      total_amount,
      items: JSON.stringify(items),
    });

    const sent = await notifyOrder(order);

    return res.status(201).json({
      success: true,
      message: 'Đặt hàng thành công!',
      data: {
        order_id: order.id,
        notification_sent: sent > 0,
        total_amount,
      },
    });
  } catch (error: any) {
    console.error('Error creating order:', error.name);
    return res.status(500).json({
      success: false,
      message: 'Lỗi server khi tạo đơn hàng.',
    });
  }
};

// GET /api/orders - Get all orders (for admin)
export const getOrders = async (req: Request, res: Response) => {
  try {
    const orders = await Order.findAll({
      order: [['created_at', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error: any) {
    console.error('Error fetching orders:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy danh sách đơn hàng.',
    });
  }
};

// GET /api/orders/:id - Get order by ID
export const getOrderById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const order = await Order.findByPk(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng.',
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error: any) {
    console.error('Error fetching order:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy thông tin đơn hàng.',
    });
  }
};

// PUT /api/orders/:id/status - Update order status
export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'shipping', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Trạng thái không hợp lệ.',
      });
    }

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng.',
      });
    }

    await order.update({ status });

    return res.status(200).json({
      success: true,
      message: 'Cập nhật trạng thái thành công.',
      data: order,
    });
  } catch (error: any) {
    console.error('Error updating order status:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi server khi cập nhật trạng thái.',
    });
  }
};

