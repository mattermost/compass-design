import type { BoardsPerson } from '../types';

/** A person as values show them: `@username` and a photo, if any. */
export interface BoardsPersonView {
  id: string;
  /** `@username`, or "Unknown user" for an id no person has (as the plugin). */
  label: string;
  name?: string;
  src?: string;
}

/**
 * Finds people by id among `people`, taking photos from `avatarSrc` or the
 * `avatars` registry (`createAvatarRegistry`).
 */
export function boardsPersonLookup(
  people: readonly BoardsPerson[] = [],
  avatars?: Partial<Record<string, string>>,
): (id: string) => BoardsPersonView {
  const byId = new Map(people.map((person) => [person.id, person]));
  return (id) => {
    const person = byId.get(id);
    return {
      id,
      label: person ? `@${person.username}` : 'Unknown user',
      name: person?.name,
      src: person?.avatarSrc ?? avatars?.[id],
    };
  };
}
