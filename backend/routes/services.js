// ============================================
// Services Routes
// CRUD operations for laundry services
// ============================================

const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

/**
 * GET /api/services
 * Get all active services (public)
 * Supports search and category filter
 */
router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = `
      SELECT s.*, u.name as partner_name, u.address as partner_address, u.phone as partner_phone
      FROM services s
      JOIN users u ON s.partner_id = u.id
      WHERE s.is_active = TRUE
    `;
    const params = [];

    // Search filter
    if (search) {
      query += ' AND (s.name LIKE ? OR s.description LIKE ? OR u.name LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    // Category filter
    if (category && category !== 'all') {
      query += ' AND s.category = ?';
      params.push(category);
    }

    query += ' ORDER BY s.created_at DESC';

    const [services] = await db.query(query, params);

    res.json({
      success: true,
      data: services
    });
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching services.'
    });
  }
});

/**
 * GET /api/services/:id
 * Get single service detail (public)
 */
router.get('/:id', async (req, res) => {
  try {
    const [services] = await db.query(
      `SELECT s.*, u.name as partner_name, u.address as partner_address, u.phone as partner_phone
       FROM services s
       JOIN users u ON s.partner_id = u.id
       WHERE s.id = ?`,
      [req.params.id]
    );

    if (services.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.'
      });
    }

    res.json({
      success: true,
      data: services[0]
    });
  } catch (error) {
    console.error('Get service detail error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching service detail.'
    });
  }
});

/**
 * GET /api/services/partner/my-services
 * Get all services by current partner (requires partner role)
 */
router.get('/partner/my-services', verifyToken, requireRole('partner'), async (req, res) => {
  try {
    const [services] = await db.query(
      'SELECT * FROM services WHERE partner_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    res.json({
      success: true,
      data: services
    });
  } catch (error) {
    console.error('Get partner services error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching your services.'
    });
  }
});

/**
 * POST /api/services
 * Create a new service (requires partner role)
 */
router.post('/', verifyToken, requireRole('partner'), async (req, res) => {
  try {
    const { name, description, price_per_kg, category, estimated_days, image_url } = req.body;

    // Validate required fields
    if (!name || !price_per_kg) {
      return res.status(400).json({
        success: false,
        message: 'Service name and price per kg are required.'
      });
    }

    // Validate price
    if (price_per_kg <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be greater than 0.'
      });
    }

    const [result] = await db.query(
      `INSERT INTO services (partner_id, name, description, price_per_kg, category, estimated_days, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        name,
        description || null,
        price_per_kg,
        category || 'regular',
        estimated_days || 3,
        image_url || null
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Service created successfully!',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating service.'
    });
  }
});

/**
 * PUT /api/services/:id
 * Update a service (requires partner role, must own the service)
 */
router.put('/:id', verifyToken, requireRole('partner'), async (req, res) => {
  try {
    // Check ownership
    const [existing] = await db.query(
      'SELECT id FROM services WHERE id = ? AND partner_id = ?',
      [req.params.id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service not found or you do not own this service.'
      });
    }

    const { name, description, price_per_kg, category, estimated_days, image_url, is_active } = req.body;

    await db.query(
      `UPDATE services SET
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        price_per_kg = COALESCE(?, price_per_kg),
        category = COALESCE(?, category),
        estimated_days = COALESCE(?, estimated_days),
        image_url = COALESCE(?, image_url),
        is_active = COALESCE(?, is_active)
       WHERE id = ? AND partner_id = ?`,
      [name, description, price_per_kg, category, estimated_days, image_url, is_active, req.params.id, req.user.id]
    );

    res.json({
      success: true,
      message: 'Service updated successfully!'
    });
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating service.'
    });
  }
});

/**
 * DELETE /api/services/:id
 * Delete a service (requires partner role, must own the service)
 */
router.delete('/:id', verifyToken, requireRole('partner'), async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM services WHERE id = ? AND partner_id = ?',
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service not found or you do not own this service.'
      });
    }

    res.json({
      success: true,
      message: 'Service deleted successfully!'
    });
  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting service.'
    });
  }
});

module.exports = router;
