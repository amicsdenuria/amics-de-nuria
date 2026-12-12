'use server';

import { currentUser } from '@clerk/nextjs/server';
import { isAdminUser } from '@/lib/isAdminUser';
import { getIsEnrolled } from '@/sanity/lib/subscriber/getIsEnrolled';

export const getUserData = async () => {
  const user = await currentUser();
  const isEnrolled = await getIsEnrolled({ clerkId: user?.id });

  return {
    user: user ? { firstName: user.firstName } : null,
    isEnrolled,
    isAdmin: isAdminUser(user),
  };
};
