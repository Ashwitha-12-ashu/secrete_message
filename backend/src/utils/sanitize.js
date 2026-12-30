// Basic text sanitization and classroom safety screening.
// Avoids storing HTML/script payloads and flags profanity or sensitive PII
// so organizers can manually review before approving.

const PROFANITY_PATTERNS = [
  /\bf+[\s._*-]*u+[\s._*-]*c+[\s._*-]*k+\w*/i,
  /\bs+[\s._*-]*h+[\s._*-]*i+[\s._*-]*t+\w*/i,
  /\bb+[\s._*-]*i+[\s._*-]*t+[\s._*-]*c+[\s._*-]*h+\w*/i,
  /\ba+[\s._*-]*s+[\s._*-]*s+[\s._*-]*h+[\s._*-]*o+[\s._*-]*l+[\s._*-]*e+\w*/i,
  /\bb+a+s+t+a+r+d+\w*/i,
  /\bs+l+u+t+\w*/i,
  /\bw+h+o+r+e+\w*/i,
  /\bd+i+c+k+\w*/i,
  /\bp+u+s+s+y+\w*/i,
  /\bc+u+n+t+\w*/i,
  /\bk+i+l+l+\s+y+o+u+r+s+e+l+f+\b/i,
  /\bgo\s+die\b/i,
  /\bkys\b/i,
  /\bn+i+g+g+\w*/i,
  /\bf+a+g+g+o+t+\w*/i,
  /\bretard\w*/i,
];

const PHONE_REGEX = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)?\d{3}[\s.-]?\d{4}\b/;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const URL_REGEX = /(?:https?:\/\/|www\.)\S+/i;
const ADDRESS_HINT_REGEX = /\b(?:apt\.?|apartment|flat\s*#?\d+|room\s*(?:no\.?|#)\s*\d+|hostel\s*room|street|avenue|boulevard|lane|pincode|zip\s*code)\b/i;

export function stripDangerousMarkup(input) {
  if (typeof input !== 'string') return '';
  return input
    // Remove script/style blocks completely
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    // Strip remaining HTML tags
    .replace(/<[^>]+>/g, '')
    // Remove null bytes and non-printable control characters (keep newline & tab)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    // Normalize CRLF
    .replace(/\r\n?/g, '\n')
    // Collapse excessive blank lines
    .replace(/\n{4,}/g, '\n\n\n')
    .trim();
}

export function sanitizeSingleLine(input) {
  return stripDangerousMarkup(input).replace(/\s+/g, ' ').trim();
}

export function analyzeSafety(text) {
  const reasons = [];

  if (PROFANITY_PATTERNS.some((pattern) => pattern.test(text))) {
    reasons.push('profanity_or_abuse');
  }

  if (PHONE_REGEX.test(text)) {
    reasons.push('possible_phone_number');
  }

  if (EMAIL_REGEX.test(text)) {
    reasons.push('possible_email_address');
  }

  if (URL_REGEX.test(text)) {
    reasons.push('external_link');
  }

  if (ADDRESS_HINT_REGEX.test(text)) {
    reasons.push('possible_address');
  }

  return {
    flagged: reasons.length > 0,
    flagReasons: reasons,
  };
}

// Strict public serializer: guarantees anonymous messages NEVER expose senderName
// and omits internal moderation metadata.
export function serializePublicMessage(doc) {
  const isAnonymous = Boolean(doc.isAnonymous);
  return {
    id: String(doc._id),
    messageText: doc.messageText,
    category: doc.category || 'Secret',
    receiverName: doc.receiverName || null,
    senderName: isAnonymous ? null : doc.senderName || null,
    isAnonymous,
    isSpecial: Boolean(doc.isSpecial),
    isViewed: Boolean(doc.isViewed),
    createdAt: doc.createdAt,
  };
}

export function serializeAdminMessage(doc) {
  const isAnonymous = Boolean(doc.isAnonymous);
  return {
    id: String(doc._id),
    messageText: doc.messageText,
    category: doc.category || 'Secret',
    receiverName: doc.receiverName || null,
    senderName: isAnonymous ? null : doc.senderName || null,
    isAnonymous,
    isSpecial: Boolean(doc.isSpecial),
    isViewed: Boolean(doc.isViewed),
    flagged: Boolean(doc.flagged),
    flagReasons: Array.isArray(doc.flagReasons) ? doc.flagReasons : [],
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}
