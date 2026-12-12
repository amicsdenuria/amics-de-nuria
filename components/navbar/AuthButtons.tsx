import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { SignInButton, SignOutButton } from '@clerk/nextjs';

import Link from 'next/link';
import { ResponsiveButton } from '../ui/responsive-button';
import type { User } from '@clerk/nextjs/server';
import { User2Icon } from 'lucide-react';

interface AuthButtonsProps {
  user: Pick<User, 'firstName'> | null;
  isAdmin: boolean;
}
const AuthButtons = ({ user, isAdmin }: AuthButtonsProps) => {
  return user ? (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div>
          <ResponsiveButton
            variant={'outline'}
            Icon={User2Icon}
            text={`Hola, ${user.firstName ?? 'Usuari'}`}
          />
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {isAdmin && (
          <>
            <DropdownMenuItem asChild>
              <Link href="/admin">Panell Admin</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/editor-revista" prefetch={false}>Editor de la revista</Link>
            </DropdownMenuItem>
          </>
        )}
        <Link href={'/subscription'}>
          <DropdownMenuItem>Subscripció</DropdownMenuItem>
        </Link>

        <DropdownMenuSeparator />
        <SignOutButton>
          <DropdownMenuItem>Tanca Sessió</DropdownMenuItem>
        </SignOutButton>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : (
    <SignInButton mode="modal">
      <div>
        <ResponsiveButton
          variant={'outline'}
          text="Inicia Sessió"
          Icon={User2Icon}
        />
      </div>
    </SignInButton>
  );
};

export default AuthButtons;
