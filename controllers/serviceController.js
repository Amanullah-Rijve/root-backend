const db = require('../config/db');
const path = require('path');
const fs = require('fs');

// GET /api/services  — public
const getAllServices = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM service_items ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error('Get services error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
};

// POST /api/services  — admin only
const createService = async (req, res) => {
  const { title, description } = req.body;
  const image_url = req.file ? `/uploads/${req.file.filename}` : null;

  if (!title) {
    return res.status(400).json({ message: 'Title is required.' });
  }

  try {
    const [result] = await db.execute(
      'INSERT INTO service_items (title, description, image_url) VALUES (?, ?, ?)',
      [title, description || '', image_url]
    );

    const [newItem] = await db.execute('SELECT * FROM service_items WHERE id = ?', [result.insertId]);
    res.status(201).json(newItem[0]);
  } catch (err) {
    console.error('Create service error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
};

// DELETE /api/services/:id  — admin only
const deleteService = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.execute('SELECT * FROM service_items WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Service item not found.' });
    }

    const item = rows[0];
    if (item.image_url) {
      const filePath = path.join(__dirname, '..', item.image_url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await db.execute('DELETE FROM service_items WHERE id = ?', [id]);
    res.json({ message: 'Service item deleted successfully.' });
  } catch (err) {
    console.error('Delete service error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAllServices, createService, deleteService };