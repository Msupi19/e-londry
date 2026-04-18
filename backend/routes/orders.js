// ============================================
// Orders Routes
// Create, view, and manage orders
// ============================================

const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

/**
 * POST /api/orders
 * Create a new order (requires user role)
 */
router.post('/', verifyToken, requireRole('user'), async (req, res) => {
  try {
    const { service_id, weight_kg, notes, pickup_address } = req.body;

    // Validate required fields
    if (!service_id || !weight_kg) {
      return res.status(400).json({
        success: false,
        message: 'Service ID and weight are required.'
      });
    }

    // Validate weight
    if (weight_kg <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Weight must be greater than 0.'
      });
    }

    // Get service to calculate price
    const [services] = await db.query(
      'SELECT * FROM services WHERE id = ? AND is_active = TRUE',
      [service_id]
    );

    if (services.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service not found or not available.'
      });
    }

    const service = services[0];
    const total_price = parseFloat(service.price_per_kg) * parseFloat(weight_kg);

    // Create order
    const [result] = await db.query(
      `INSERT INTO orders (user_id, service_id, weight_kg, total_price, notes, pickup_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, service_id, weight_kg, total_price, notes || null, pickup_address || null]
    );

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      data: {
        id: result.insertId,
        service_name: service.name,
        weight_kg,
        price_per_kg: service.price_per_kg,
        total_price,
        status: 'pending'
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating order.'
    });
  }
});

/**
 * GET /api/orders/my-orders
 * Get current user's orders (requires user role)
 */
router.get('/my-orders', verifyToken, requireRole('user'), async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.*, s.name as service_name, s.category, s.price_per_kg, 
              u.name as partner_name, u.phone as partner_phone
       FROM orders o
       JOIN services s ON o.service_id = s.id
       JOIN users u ON s.partner_id = u.id
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching orders.'
    });
  }
});

/**
 * GET /api/orders/partner-orders
 * Get orders for partner's services (requires partner role)
 */
router.get('/partner-orders', verifyToken, requireRole('partner'), async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.*, s.name as service_name, s.category, s.price_per_kg,
              u.name as customer_name, u.phone as customer_phone, u.email as customer_email
       FROM orders o
       JOIN services s ON o.service_id = s.id
       JOIN users u ON o.user_id = u.id
       WHERE s.partner_id = ?
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('Get partner orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching partner orders.'
    });
  }
});

/**
 * PUT /api/orders/:id/status
 * Update order status (requires partner role)
 */
router.put('/:id/status', verifyToken, requireRole('partner'), async (req, res) => {
  try {
    const { status } = req.body;

    // Valid status values
    const validStatuses = ['pending', 'confirmed', 'picked_up', 'washing', 'drying', 'ironing', 'ready', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    // Verify the order belongs to partner's service
    const [orders] = await db.query(
      `SELECT o.id FROM orders o
       JOIN services s ON o.service_id = s.id
       WHERE o.id = ? AND s.partner_id = ?`,
      [req.params.id, req.user.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or does not belong to your service.'
      });
    }

    // Update status
    await db.query(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, req.params.id]
    );

    res.json({
      success: true,
      message: `Order status updated to "${status}".`
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating order status.'
    });
  }
});

/**
 * GET /api/orders/:id
 * Get single order detail (requires auth)
 */
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.*, s.name as service_name, s.category, s.price_per_kg, s.estimated_days,
              u.name as partner_name, u.phone as partner_phone, u.address as partner_address,
              cu.name as customer_name, cu.phone as customer_phone, cu.email as customer_email
       FROM orders o
       JOIN services s ON o.service_id = s.id
       JOIN users u ON s.partner_id = u.id
       JOIN users cu ON o.user_id = cu.id
       WHERE o.id = ?`,
      [req.params.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    const order = orders[0];

    // Only allow access to own orders or partner's orders or admin
    if (
      req.user.role === 'admin' ||
      order.user_id === req.user.id ||
      order.partner_id === req.user.id
    ) {
      return res.json({
        success: true,
        data: order
      });
    }

    return res.status(403).json({
      success: false,
      message: 'Access denied.'
    });
  } catch (error) {
    console.error('Get order detail error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching order detail.'
    });
  }
});

module.exports = router;
