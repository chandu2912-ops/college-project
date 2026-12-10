import express from 'express';
import Item from '../models/Item.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

function formatItem(doc, includePrivate = false) {
  const obj = doc.toObject();
  const formatted = {
    ...obj,
    id: obj.clientId || obj._id.toString(),
    _id: obj._id.toString(),
  };
  if (!includePrivate) {
    delete formatted.contactPrivate;
    delete formatted.privateVerification;
  }
  return formatted;
}

// GET /api/items
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { type, category, status, search } = req.query;
    const filter = {};
    if (type && type !== 'all') filter.type = type;
    if (category && category !== 'all') filter.category = category;
    if (status && status !== 'all') filter.status = status;
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { itemName: regex },
        { description: regex },
        { location: regex },
        { brand: regex },
        { color: regex },
      ];
    }

    const items = await Item.find(filter).sort({ createdAt: -1 });
    const isAdmin = req.user?.role === 'admin';
    return res.json({ items: items.map((i) => formatItem(i, isAdmin)) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/items
router.post('/', optionalAuth, async (req, res) => {
  try {
    const {
      clientId,
      type,
      userId,
      reporterName,
      itemName,
      category,
      description,
      image,
      date,
      time,
      location,
      color,
      brand,
      identifyingFeatures,
      contactPrivate,
    } = req.body;

    if (!type || !itemName || !category || !description || !date || !location) {
      return res.status(400).json({ error: 'Missing required item report fields.' });
    }

    const created = await Item.create({
      clientId: clientId || `${type}-${Date.now()}`,
      type,
      userId: req.user?.id || userId || 'guest',
      reporterName: req.user?.name || reporterName || 'Anonymous User',
      itemName: itemName.trim(),
      category: category.trim(),
      description: description.trim(),
      image: image || '',
      date,
      time: time || '12:00',
      location: location.trim(),
      color: color || '',
      brand: brand || '',
      identifyingFeatures: identifyingFeatures || '',
      contactPrivate: contactPrivate || '',
      status: 'active',
    });

    return res.status(201).json({ item: formatItem(created, true) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/items/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'matched', 'recovered'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }

    const updated = await Item.findOneAndUpdate(
      { $or: [{ clientId: req.params.id }, { _id: req.params.id }] },
      { status },
      { new: true }
    );

    if (!updated) return res.status(404).json({ error: 'Item not found.' });
    return res.json({ item: formatItem(updated, false) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/items/seed (Loads initial demo items into MongoDB)
router.post('/seed', async (req, res) => {
  try {
    const { items = [], reset = false } = req.body;
    if (reset) {
      await Item.deleteMany({});
    }
    const count = await Item.countDocuments();
    if (count === 0 && Array.isArray(items) && items.length > 0) {
      const docs = items.map((item) => ({
        ...item,
        clientId: item.id,
      }));
      await Item.insertMany(docs);
    }
    const allItems = await Item.find({}).sort({ createdAt: -1 });
    return res.json({ items: allItems.map((i) => formatItem(i, false)) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
