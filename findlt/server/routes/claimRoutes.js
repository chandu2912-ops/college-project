import express from 'express';
import Claim from '../models/Claim.js';
import Item from '../models/Item.js';
import Notification from '../models/Notification.js';
import { optionalAuth, protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/claims
router.get('/', optionalAuth, async (req, res) => {
  try {
    const filter = req.user?.role === 'admin' ? {} : req.user ? { claimantId: req.user.id } : {};
    const claims = await Claim.find(filter).sort({ createdAt: -1 });
    return res.json({
      claims: claims.map((c) => ({ ...c.toObject(), id: c._id.toString() })),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/claims
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { matchId, lostItemId, foundItemId, claimantId, claimantName, answers, notes } = req.body;
    if (!matchId || !lostItemId || !foundItemId || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ error: 'Invalid claim payload.' });
    }

    const claim = await Claim.create({
      matchId,
      lostItemId,
      foundItemId,
      claimantId: req.user?.id || claimantId || 'guest',
      claimantName: req.user?.name || claimantName || 'Claimant',
      answers,
      notes: notes || '',
      status: 'pending',
      recoveryStatus: 'verification_pending',
    });

    await Notification.create({
      userId: claim.claimantId,
      type: 'claim',
      title: 'Ownership Verification Submitted',
      message: 'Your private verification answers have been securely submitted for admin review.',
      matchId,
      read: false,
    });

    return res.status(201).json({ claim: { ...claim.toObject(), id: claim._id.toString() } });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/claims/:id/review (Admin only)
router.patch('/:id/review', protect, requireAdmin, async (req, res) => {
  try {
    const { decision, recoveryStatus } = req.body;
    if (!['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({ error: 'Decision must be approved or rejected.' });
    }

    const nextRecovery =
      recoveryStatus || (decision === 'approved' ? 'ready_for_pickup' : 'rejected');

    const claim = await Claim.findByIdAndUpdate(
      req.params.id,
      { status: decision, recoveryStatus: nextRecovery, reviewedAt: new Date() },
      { new: true }
    );

    if (!claim) return res.status(404).json({ error: 'Claim not found.' });

    if (decision === 'approved' || nextRecovery === 'recovered') {
      const nextItemStatus = nextRecovery === 'recovered' ? 'recovered' : 'matched';
      await Item.updateMany(
        {
          $or: [
            { clientId: { $in: [claim.lostItemId, claim.foundItemId] } },
          ],
        },
        { status: nextItemStatus }
      );
    }

    await Notification.create({
      userId: claim.claimantId,
      type: nextRecovery === 'recovered' ? 'recovery' : 'claim',
      title:
        nextRecovery === 'recovered'
          ? 'Item Successfully Recovered!'
          : decision === 'approved'
          ? 'Ownership Claim Approved!'
          : 'Ownership Claim Rejected',
      message:
        nextRecovery === 'recovered'
          ? 'Your item has been marked as Recovered.'
          : decision === 'approved'
          ? 'Your ownership claim was approved! Coordinate pickup at Campus Security Desk.'
          : 'Your ownership claim could not be verified.',
      matchId: claim.matchId,
      read: false,
    });

    return res.json({ claim: { ...claim.toObject(), id: claim._id.toString() } });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
