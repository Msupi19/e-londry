// ============================================
// Admin Routes
// Admin-only management endpoints
// ============================================

const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

// All admin routes require admin role
router.use(verifyToken, requireRole('admin'));

/**
 * GET /api/admin/users
 * Get all users (admin only)
 */
router.get('/users', async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, name, email, phone, role, address, created_at FROM users ORDER BY created_at DESC'
    );

    res.json({
      success: true,
      data: users,
      total: users.length
    });
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users.'
    });
  }
});

/**
 * GET /api/admin/orders
 * Get all orders (admin only)
 */
router.get('/orders', async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.*, s.name as service_name, s.category,
              cu.name as customer_name, cu.email as customer_email,
              pu.name as partner_name
       FROM orders o
       JOIN services s ON o.service_id = s.id
       JOIN users cu ON o.user_id = cu.id
       JOIN users pu ON s.partner_id = pu.id
       ORDER BY o.created_at DESC`
    );

    res.json({
      success: true,
      data: orders,
      total: orders.length
    });
  } catch (error) {
    console.error('Admin get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching orders.'
    });
  }
});

/**
 * GET /api/admin/stats
 * Get dashboard statistics (admin only)
 */
router.get('/stats', async (req, res) => {
  try {
    const [[{ totalUsers }]] = await db.query('SELECT COUNT(*) as totalUsers FROM users');
    const [[{ totalPartners }]] = await db.query("SELECT COUNT(*) as totalPartners FROM users WHERE role = 'partner'");
    const [[{ totalServices }]] = await db.query('SELECT COUNT(*) as totalServices FROM services');
    const [[{ totalOrders }]] = await db.query('SELECT COUNT(*) as totalOrders FROM orders');
    const [[{ totalRevenue }]] = await db.query('SELECT COALESCE(SUM(total_price), 0) as totalRevenue FROM orders WHERE status != "cancelled"');
    const [[{ pendingOrders }]] = await db.query("SELECT COUNT(*) as pendingOrders FROM orders WHERE status = 'pending'");

    res.json({
      success: true,
      data: {
        totalUsers,
        totalPartners,
        totalServices,
        totalOrders,
        totalRevenue,
        pendingOrders
      }
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching stats.'
    });
  }
});

/**
 * DELETE /api/admin/users/:id
 * Delete a user (admin only)
 */
router.delete('/users/:id', async (req, res) => {
  try {
    // Prevent deleting yourself
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account.'
      });
    }

    const [result] = await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully.'
    });
  } catch (error) {
    console.error('Admin delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting user.'
    });
  }
});

module.exports = router;
