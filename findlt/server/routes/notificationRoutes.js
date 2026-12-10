import express from 'express';
import Notification from '../models/Notification.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// GET /api/notifications
router.get('/', optionalAuth, async (req, res) => {
  try {
    const filter =
      req.user && req.user.role !== 'admin' ? { userId: req.user.id } : {};
    const list = await Notification.find(filter).sort({ createdAt: -1 }).limit(30);
    return res.json({
      notifications: list.map((n) => ({ ...n.toObject(), id: n._id.toString() })),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/notifications/:id/read
router.patch('/:id/read', async (req, res) => {
  try {
    const updated = await Notification.findByIdAndUpdate(
      req.params.id,
      { read: true },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Notification not found.' });
    return res.json({ notification: { ...updated.toObject(), id: updated._id.toString() } });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/notifications/read-all
router.patch('/read-all', optionalAuth, async (req, res) => {
  try {
    const filter = req.user ? { userId: req.user.id } : {};
    await Notification.updateMany(filter, { read: true });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
