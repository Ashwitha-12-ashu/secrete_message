import mongoose from 'mongoose';
import { MESSAGE_MAX_LENGTH, NAME_MAX_LENGTH } from '../utils/constants.js';

const messageSchema = new mongoose.Schema(
  {
    messageText: {
      type: String,
      required: [true, 'Message text is required'],
      trim: true,
      minlength: [1, 'Message cannot be empty'],
      maxlength: [MESSAGE_MAX_LENGTH, `Message cannot exceed ${MESSAGE_MAX_LENGTH} characters`],
    },
    category: {
      type: String,
      default: 'Secret',
      trim: true,
      maxlength: 40,
    },
    senderName: {
      type: String,
      default: null,
      trim: true,
      maxlength: [NAME_MAX_LENGTH, `Sender name cannot exceed ${NAME_MAX_LENGTH} characters`],
    },
    receiverName: {
      type: String,
      default: null,
      trim: true,
      maxlength: [NAME_MAX_LENGTH, `Receiver name cannot exceed ${NAME_MAX_LENGTH} characters`],
    },
    isAnonymous: {
      type: Boolean,
      default: true,
    },
    isSpecial: {
      type: Boolean,
      default: false,
    },
    isViewed: {
      type: Boolean,
      default: false,
      index: true,
    },
    flagged: {
      type: Boolean,
      default: false,
      index: true,
    },
    flagReasons: {
      type: [String],
      default: [],
    },
    submissionToken: {
      type: String,
      default: undefined,
      index: { unique: true, sparse: true },
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Defense-in-depth: never store senderName when isAnonymous is true
messageSchema.pre('save', function enforceAnonymity(next) {
  if (this.isAnonymous) {
    this.senderName = null;
  }
  next();
});

messageSchema.index({ createdAt: 1 });

export const Message = mongoose.model('Message', messageSchema);
