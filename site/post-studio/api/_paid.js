// MONEY RULE (owner, Dec 4 2026): only the paid features the owner has switched on may spend money.
// On: 'voice' (reel voice, ElevenLabs, api/voice.js) and 'story' ("Write the story" drafts, Claude, api/stories.js).
// Everything else that would call a paid API is OFF and falls back to the free route or says it is switched off.
// To switch one on, the owner must say yes to it (and its cost) first; then add its name here.
export const PAID_ON = new Set(['voice', 'story']);
export const paidOn = name => PAID_ON.has(name);
export const OFF_MSG = 'Switched off by the owner (money rule): this feature uses paid AI. Ask her to switch it on.';
