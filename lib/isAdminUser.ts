import type { User } from '@clerk/nextjs/server';

export function isAdminUser(user: Pick<User, 'privateMetadata'> | null): boolean {
  return user?.privateMetadata.is_admin === true;
}
