export const CATEGORIES = [
  {
    value: 'Crush Confessions',
    label: 'Crush Confessions',
    emoji: '❤️',
    description: 'Unsaid butterflies & secret admiration',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    glow: 'rgba(244, 114, 182, 0.24)',
    sealColor: '#db2777',
  },
  {
    value: 'Funny Memories',
    label: 'Funny Memories',
    emoji: '😂',
    description: 'Classroom chaos & unforgettable laughs',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    glow: 'rgba(251, 191, 36, 0.22)',
    sealColor: '#9333ea',
  },
  {
    value: 'Appreciation',
    label: 'Appreciation',
    emoji: '🫶',
    description: 'Gratitude for friends, mentors & classmates',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    glow: 'rgba(52, 211, 153, 0.22)',
    sealColor: '#7c3aed',
  },
  {
    value: 'Never Told',
    label: 'Never Told',
    emoji: '🤫',
    description: 'Stories kept quiet until tonight',
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
    glow: 'rgba(139, 92, 246, 0.26)',
    sealColor: '#6d28d9',
  },
  {
    value: 'Friendly Roasts',
    label: 'Friendly Roasts',
    emoji: '🔥',
    description: 'Playful jokes — keep it kind & fun',
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    glow: 'rgba(251, 146, 60, 0.22)',
    sealColor: '#c026d3',
  },
  {
    value: 'Random Thoughts',
    label: 'Random Thoughts',
    emoji: '💭',
    description: 'Late-night musings & plot twists',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    glow: 'rgba(96, 165, 250, 0.22)',
    sealColor: '#5b21b6',
  },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.value, c]));

export const MESSAGE_MAX_LENGTH = 500;
export const NAME_MAX_LENGTH = 60;

export const FLAG_REASON_LABELS = {
  profanity_or_abuse: 'Profanity / abusive wording',
  possible_phone_number: 'Possible phone number',
  possible_email_address: 'Possible email address',
  external_link: 'External link',
  possible_address: 'Possible address / room info',
};
