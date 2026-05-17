const db = require('../config/db');
const path = require('path');
const fs = require('fs');

// GET /api/work  — public
const getAllWork = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM work_items ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error('Get work error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
};

// POST /api/work  — admin only
const createWork = async (req, res) => {
  const { title, category } = req.body;
  const image_url = req.file ? `/uploads/${req.file.filename}` : null;

  if (!title || !category) {
    return res.status(400).json({ message: 'Title and category are required.' });
  }

  try {
    const [result] = await db.execute(
      'INSERT INTO work_items (title, category, image_url) VALUES (?, ?, ?)',
      [title, category, image_url]
    );

    const [newItem] = await db.execute('SELECT * FROM work_items WHERE id = ?', [result.insertId]);
    res.status(201).json(newItem[0]);
  } catch (err) {
    console.error('Create work error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
};

// DELETE /api/work/:id  — admin only
const deleteWork = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.execute('SELECT * FROM work_items WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Work item not found.' });
    }

    const item = rows[0];
    if (item.image_url) {
      const filePath = path.join(__dirname, '..', item.image_url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await db.execute('DELETE FROM work_items WHERE id = ?', [id]);
    res.json({ message: 'Work item deleted successfully.' });
  } catch (err) {
    console.error('Delete work error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getAllWork, createWork, deleteWork };