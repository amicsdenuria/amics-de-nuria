import { currentUser } from '@clerk/nextjs/server';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { isAdminUser } from '@/lib/isAdminUser';
import { MagazineEditor } from './MagazineEditor';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Taller de redacció · Flor de Neu',
  robots: { index: false, follow: false },
};

export default async function MagazineEditorPage() {
  if (!isAdminUser(await currentUser())) redirect('/');

  return <MagazineEditor />;
}
