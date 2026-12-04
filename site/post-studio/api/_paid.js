// MONEY RULE (owner, Dec 4 2026): Claude (Anthropic key) and ElevenLabs credits may be used wherever needed.
// Anything billed separately (any other paid tool, API, wallet, ads, purchases, upgrades) needs the owner's yes first, with the exact amount.
// Every feature here runs on Claude or ElevenLabs, so all are on. Remove a name to switch a feature off.
export const PAID_ON = new Set(['voice', 'story', 'article', 'books', 'plan', 'review']);
export const paidOn = name => PAID_ON.has(name);
export const OFF_MSG = 'Switched off by the owner (money rule): ask her to switch it on.';
