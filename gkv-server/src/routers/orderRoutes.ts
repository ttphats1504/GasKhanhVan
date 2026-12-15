import { requireOrderSecret } from './requireOrderSecret';
import express from 'express';
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
} from '../controllers/ordersController';

const router = express.Router();

// POST /api/orders - Create new order
router.post('/', createOrder);

router.use(requireOrderSecret);

// GET /api/orders - Get all orders
router.get('/', getOrders);

// GET /api/orders/:id - Get order by ID
router.get('/:id', getOrderById);

// PUT /api/orders/:id/status - Update order status
router.put('/:id/status', updateOrderStatus);

export default router;

