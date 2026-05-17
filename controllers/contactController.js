const db = require('../config/db');
const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// POST /api/contact  — public
const submitContact = async (req, res) => {
  const { name_company, challenge, budget } = req.body;

  if (!name_company || !challenge || !budget) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  try {
    // Save to DB
    await db.execute(
      'INSERT INTO contact_submissions (name_company, challenge, budget) VALUES (?, ?, ?)',
      [name_company, challenge, budget]
    );

    // Send email notification
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: `New Project Inquiry from ${name_company}`,
      html: `
        <div style="font-family: Arial, sans-serif; background: #0B0D0F; color: #fff; padding: 24px; border-radius: 8px;">
          <h2 style="color: #5FB644;">New Project Inquiry — ROOT Studio</h2>
          <hr style="border-color: #5FB644;" />
          <p><strong>Name / Company:</strong> ${name_company}</p>
          <p><strong>Visual Challenge:</strong><br/>${challenge}</p>
          <p><strong>Budget Range:</strong> ${budget}</p>
          <hr style="border-color: #333;" />
          <p style="color: #888; font-size: 12px;">Submitted via root-studio contact form</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.status(201).json({
      message: "Thanks for reaching out. Our creative lead will review your inquiry and respond within 24 hours to discuss the next steps.",
    });
  } catch (err) {
    console.error('Contact submit error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// GET /api/contact  — admin only, view all submissions
const getAllSubmissions = async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM contact_submissions ORDER BY submitted_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Get submissions error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
};

// DELETE /api/contact/:id  — admin only
const deleteSubmission = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.execute('SELECT id FROM contact_submissions WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Submission not found.' });
    }
    await db.execute('DELETE FROM contact_submissions WHERE id = ?', [id]);
    res.json({ message: 'Submission deleted.' });
  } catch (err) {
    console.error('Delete submission error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { submitContact, getAllSubmissions, deleteSubmission };