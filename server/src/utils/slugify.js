import { Event } from '../models/Event.js';

export function toSlug(input) {
  const base = String(input || 'event')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return base || 'event';
}

export async function generateUniqueSlug(desired, excludeEventId = null) {
  const base = toSlug(desired);
  let candidate = base;
  let counter = 1;

  while (true) {
    const query = { slug: candidate };
    if (excludeEventId) {
      query._id = { $ne: excludeEventId };
    }
    const existing = await Event.exists(query);
    if (!existing) {
      return candidate;
    }
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}
