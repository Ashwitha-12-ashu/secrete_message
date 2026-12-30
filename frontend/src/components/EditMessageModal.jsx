import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Sparkles, Save } from 'lucide-react';
import { MESSAGE_MAX_LENGTH, NAME_MAX_LENGTH } from '../constants/categories.js';

export function EditMessageModal({ open, message, saving, onSave, onClose }) {
  const [messageText, setMessageText] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [isSpecial, setIsSpecial] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (message && open) {
      setMessageText(message.messageText || '');
      setReceiverName(message.receiverName || '');
      setIsSpecial(Boolean(message.isSpecial));
      setError('');
    }
  }, [message, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!messageText.trim()) {
      setError('Message cannot be empty.');
      return;
    }
    if (messageText.length > MESSAGE_MAX_LENGTH) {
      setError(`Message cannot exceed ${MESSAGE_MAX_LENGTH} characters.`);
      return;
    }
    setError('');
    onSave({
      messageText: messageText.trim(),
      receiverName: receiverName.trim() || null,
      isSpecial,
    });
  };

  return (
    <AnimatePresence>
      {open && message && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink/35 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            className="glass-card relative z-10 w-full max-w-xl rounded-2xl bg-white p-6"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between border-b border-violet-100 pb-4">
              <h3 className="font-display text-xl font-semibold text-ink">Edit Message</h3>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1.5 text-muted transition hover:bg-violet-50 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-plum">
                    Message
                  </label>
                  <span
                    className={`font-mono text-xs ${
                      messageText.length > MESSAGE_MAX_LENGTH * 0.9 ? 'text-rose-600' : 'text-muted'
                    }`}
                  >
                    {messageText.length}/{MESSAGE_MAX_LENGTH}
                  </span>
                </div>
                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value.slice(0, MESSAGE_MAX_LENGTH))}
                  rows={5}
                  className="glass-input w-full resize-none rounded-xl px-3.5 py-3 text-sm leading-relaxed"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-plum">
                  For Someone (Optional)
                </label>
                <input
                  type="text"
                  value={receiverName}
                  maxLength={NAME_MAX_LENGTH}
                  onChange={(e) => setReceiverName(e.target.value)}
                  placeholder="Leave blank if none"
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm placeholder:text-muted/60"
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-violet-100 bg-violet-50/50 px-4 py-3">
                <span className="flex items-center gap-2.5 text-sm text-ink">
                  <Sparkles className="h-4 w-4 text-blush" />
                  <span>
                    <strong className="font-medium">Special Confetti Reveal</strong>
                    <span className="block text-xs text-muted">
                      Trigger confetti when revealed on screen
                    </span>
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={isSpecial}
                  onChange={(e) => setIsSpecial(e.target.checked)}
                  className="h-4 w-4 accent-purple-600"
                />
              </label>

              {error && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button type="button" onClick={onClose} className="btn-ghost px-4 py-2 text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary px-5 py-2 text-sm">
                  <Save className="h-4 w-4" />
                  <span>{saving ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
