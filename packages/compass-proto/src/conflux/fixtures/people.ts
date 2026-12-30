import type { ConfluxPerson } from '../types';

/**
 * People the share modal can search. Ids are the shared fixture user ids
 * (`src/fixtures/users.ts`), so `createAvatarRegistry` maps the docs app's
 * avatar images onto them.
 */
export const CONFLUX_PEOPLE: ConfluxPerson[] = [
  { id: 'aiko-tan', username: 'aiko.tan', name: 'Aiko Tan' },
  { id: 'arjun-patel', username: 'arjun.patel', name: 'Arjun Patel' },
  { id: 'danielle-okoro', username: 'danielle.okoro', name: 'Danielle Okoro' },
  { id: 'darius-cole', username: 'darius.cole', name: 'Darius Cole' },
  { id: 'emma-novak', username: 'emma.novak', name: 'Emma Novak' },
  { id: 'leila-haddad', username: 'leila.haddad', name: 'Leila Haddad' },
];
