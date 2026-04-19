'use client';

import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/authStore';
import { logout } from '@/utils/logout';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function Navbar() {
  const { user } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <header className='border-b bg-background'>
      <div className='container mx-auto flex h-16 items-center justify-between px-4'>
        <Link href='/dashboard' className='text-xl font-bold tracking-tight'>
          🔥 Sneaker Drops
        </Link>

        <div className='flex items-center gap-4'>
          {user ? (
            <>
              <span className='text-sm text-muted-foreground'>
                Logged in as <strong>{user.username}</strong>
              </span>
              <Button variant='outline' size='sm' onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <div className='flex gap-2'>
              <Link href='/login'>
                <Button variant='outline' size='sm'>
                  Login
                </Button>
              </Link>
              <Link href='/register'>
                <Button size='sm'>Register</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
