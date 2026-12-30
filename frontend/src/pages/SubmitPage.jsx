import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, RotateCcw, AlertCircle, HeartHandshake } from 'lucide-react';
import { BackgroundCanvas } from '../components/BackgroundCanvas.jsx';
import { BrandLogo } from '../components/BrandLogo.jsx';
import { GlowingEnvelope } from '../components/GlowingEnvelope.jsx';
import { PageTransition } from '../components/PageTransition.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { MESSAGE_MAX_LENGTH, NAME_MAX_LENGTH } from '../constants/categories.js';
import { api } from '../services/api.js';

function createSubmissionToken() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `sb_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

// Pure, minimal student submission view:
// ONLY enter the message and submit — no categories, no names, no links, nothing else.
export function SubmitPage() {
  useDocumentTitle('SECRET BOX');

  const [messageText, setMessageText] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const tokenRef = useRef(createSubmissionToken());

  const remaining = MESSAGE_MAX_LENGTH - messageText.length;

  const resetForm = () => {
    setMessageText('');
    setReceiverName('');
    setError('');
    setSubmitted(false);
    tokenRef.current = createSubmissionToken();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedMsg = messageText.trim();
    if (!trimmedMsg) {
      setError('Please enter your secret message.');
      return;
    }
    if (trimmedMsg.length > MESSAGE_MAX_LENGTH) {
      setError(`Keep it under ${MESSAGE_MAX_LENGTH} characters.`);
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await api.submitMessage({
        messageText: trimmedMsg,
        receiverName: receiverName.trim() || null,
        isAnonymous: true,
        submissionToken: tokenRef.current,
      });
      setSubmitted(true);
    } catch (err) {
      if (err?.data?.code === 'DUPLICATE_SUBMISSION') {
        setSubmitted(true);
      } else {
        setError(err.message || 'Could not send your message. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-6">
      <BackgroundCanvas />

      <PageTransition className="relative z-10 w-full max-w-md">
        <div className="mb-7 flex justify-center">
          <BrandLogo />
        </div>

        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.section
              key="success"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="glass-card rounded-3xl px-7 py-12 text-center sm:px-9"
            >
              <div className="mx-auto mb-6 flex justify-center">
                <GlowingEnvelope
                  size="sm"
                  glowColor="rgba(244, 114, 182, 0.28)"
                  sealColor="#db2777"
                />
              </div>

              <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                Your secret has safely entered the box! 💌
              </h1>

              <button
                type="button"
                onClick={resetForm}
                className="btn-primary mt-8 w-full px-8 py-3.5 text-sm sm:w-auto"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Send Another</span>
              </button>
            </motion.section>
          ) : (
            <motion.section
              key="form"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-card rounded-3xl p-6 sm:p-8"
            >
              <h1 className="text-center font-display text-3xl font-semibold text-gradient sm:text-4xl">
                Write Your Secret
              </h1>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <textarea
                    id="messageText"
                    value={messageText}
                    onChange={(e) => {
                      setMessageText(e.target.value.slice(0, MESSAGE_MAX_LENGTH));
                      if (error) setError('');
                    }}
                    rows={6}
                    maxLength={MESSAGE_MAX_LENGTH}
                    placeholder="Write your message..."
                    autoFocus
                    className="glass-input w-full resize-none rounded-2xl px-4 py-4 text-base leading-relaxed placeholder:text-muted/60"
                  />
                  <div className="mt-1.5 flex justify-end">
                    <span
                      className={`font-mono text-[11px] ${
                        remaining <= 40 ? 'text-rose-600' : 'text-muted/80'
                      }`}
                    >
                      {messageText.length}/{MESSAGE_MAX_LENGTH}
                    </span>
                  </div>
                </div>

                <div className="relative">
                  <HeartHandshake className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blush" />
                  <input
                    id="receiverName"
                    type="text"
                    value={receiverName}
                    maxLength={NAME_MAX_LENGTH}
                    onChange={(e) => setReceiverName(e.target.value)}
                    placeholder="For someone? (Optional)"
                    className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm placeholder:text-muted/60"
                  />
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
                      role="alert"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full py-3.5 text-base"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Submit</span>
                    </>
                  )}
                </button>
              </form>
            </motion.section>
          )}
        </AnimatePresence>
      </PageTransition>
    </div>
  );
}
