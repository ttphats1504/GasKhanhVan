import { Request, Response } from 'express';
import Order from '../models/OrderModel';
import axios from 'axios';

interface OrderItem {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CreateOrderBody {
  customer_name: string;
  phone: string;
  address: string;
  items: OrderItem[];
}

// POST /api/orders - Create new order
export const createOrder = async (req: Request, res: Response) => {
  try {
    const { customer_name, phone, address, items }: CreateOrderBody = req.body;

    // Validate input
    if (!customer_name || !phone || !address || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu thông tin đặt hàng. Vui lòng điền đầy đủ họ tên, SĐT, địa chỉ và sản phẩm.',
      });
    }

    // Validate phone
    if (!/^[0-9]{10,11}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại không hợp lệ.',
      });
    }

    // Calculate total amount
    const total_amount = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // Create order
    const order = await Order.create({
      customer_name,
      phone,
      address,
      total_amount,
      items: JSON.stringify(items),
    });

    // Trigger internal webhook (non-blocking)
    triggerOrderWebhook(order.id);

    return res.status(201).json({
      success: true,
      message: 'Đặt hàng thành công!',
      data: {
        order_id: order.id,
        total_amount,
      },
    });
  } catch (error: any) {
    console.error('Error creating order:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi server khi tạo đơn hàng.',
    });
  }
};

// Trigger internal webhook (non-blocking)
const triggerOrderWebhook = async (order_id: number) => {
  try {
    const webhookUrl = `${process.env.SERVER_URL || 'http://localhost:3001'}/internal/webhook/order-created`;
    
    // Fire and forget - don't await
    axios.post(
      webhookUrl,
      { order_id },
      {
        headers: {
          'x-webhook-secret': process.env.WEBHOOK_SECRET || 'default-secret',
        },
        timeout: 10000,
      }
    ).catch((err) => {
      console.error('Webhook trigger failed:', err.message);
    });
  } catch (error: any) {
    console.error('Error triggering webhook:', error.message);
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

