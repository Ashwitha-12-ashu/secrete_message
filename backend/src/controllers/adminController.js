import { Message } from '../models/Message.js';
import { MESSAGE_MAX_LENGTH, NAME_MAX_LENGTH } from '../utils/constants.js';
import {
  analyzeSafety,
  sanitizeSingleLine,
  serializeAdminMessage,
  stripDangerousMarkup,
} from '../utils/sanitize.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getStats(_req, res, next) {
  try {
    const [total, viewed, flagged, special] = await Promise.all([
      Message.countDocuments(),
      Message.countDocuments({ isViewed: true }),
      Message.countDocuments({ flagged: true }),
      Message.countDocuments({ isSpecial: true }),
    ]);

    return res.json({
      success: true,
      data: {
        total,
        unviewed: Math.max(0, total - viewed),
        viewed,
        special,
        flagged,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAllMessages(req, res, next) {
  try {
    const { viewed, flagged, search, sort } = req.query;
    const filter = {};

    if (viewed === 'true') filter.isViewed = true;
    else if (viewed === 'false') filter.isViewed = false;

    if (flagged === 'true') filter.flagged = true;
    else if (flagged === 'false') filter.flagged = false;

    if (typeof search === 'string' && search.trim()) {
      const safeRegex = new RegExp(escapeRegex(search.trim().slice(0, 100)), 'i');
      filter.$or = [{ messageText: safeRegex }, { receiverName: safeRegex }];
    }

    const sortOption = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const docs = await Message.find(filter).sort(sortOption).lean();

    return res.json({
      success: true,
      count: docs.length,
      data: docs.map(serializeAdminMessage),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMessageById(req, res, next) {
  try {
    const doc = await Message.findById(req.params.id).lean();
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }
    return res.json({
      success: true,
      data: serializeAdminMessage(doc),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateMessage(req, res, next) {
  try {
    const doc = await Message.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }

    if (req.body.messageText !== undefined) {
      const cleaned = stripDangerousMarkup(req.body.messageText);
      if (!cleaned) {
        return res.status(400).json({ success: false, message: 'Message cannot be empty.' });
      }
      if (cleaned.length > MESSAGE_MAX_LENGTH) {
        return res.status(400).json({
          success: false,
          message: `Message cannot exceed ${MESSAGE_MAX_LENGTH} characters.`,
        });
      }
      doc.messageText = cleaned;
    }

    if (req.body.receiverName !== undefined) {
      const cleanedReceiver = req.body.receiverName
        ? sanitizeSingleLine(req.body.receiverName).slice(0, NAME_MAX_LENGTH)
        : '';
      doc.receiverName = cleanedReceiver || null;
    }

    if (req.body.isSpecial !== undefined) {
      doc.isSpecial = Boolean(req.body.isSpecial);
    }

    if (req.body.isViewed !== undefined) {
      doc.isViewed = Boolean(req.body.isViewed);
    }

    const combined = [doc.messageText, doc.receiverName || '', doc.senderName || ''].join(' ');
    const { flagged, flagReasons } = analyzeSafety(combined);
    doc.flagged = flagged;
    doc.flagReasons = flagReasons;

    await doc.save();

    return res.json({
      success: true,
      message: 'Message updated.',
      data: serializeAdminMessage(doc),
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteMessage(req, res, next) {
  try {
    const doc = await Message.findByIdAndDelete(req.params.id).lean();
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }
    return res.json({
      success: true,
      message: 'Message permanently deleted.',
      data: { id: String(doc._id) },
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteViewedMessages(_req, res, next) {
  try {
    const result = await Message.deleteMany({ isViewed: true });
    return res.json({
      success: true,
      message: `Deleted ${result.deletedCount} viewed message(s).`,
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    return next(err);
  }
}
