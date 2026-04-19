'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLogin } from '@/hooks/use-auth';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FieldValues, useForm } from 'react-hook-form';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();
  const loginMutation = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: 'shohan@gmail.com',
      password: 'pass1234',
    },
  });

  const onSubmit = async (data: FieldValues) => {
    try {
      await loginMutation.mutateAsync({
        email: data.email,
        password: data.password,
      });
      toast.success('Login successful!');
      router.replace('/');
    } catch (err: unknown) {
      toast.error('Login failed. Please check your credentials and try again.');
    }
  };

  return (
    <div className='page-pattern flex min-h-screen items-center justify-center p-4'>
      <Card className='shadow-card rounded-xl shadow-2xl md:shadow-card-hover w-full max-w-md border-0 transition-shadow'>
        <CardHeader className='pb-2 text-center'>
          <CardTitle className='text-2xl font-semibold tracking-tight'>Welcome Back</CardTitle>
          <CardDescription>Sign in to your account</CardDescription>
        </CardHeader>
        <CardContent className='pt-2'>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='email'>Email</Label>
              <Input
                id='email'
                placeholder='Enter your email'
                {...register('email', { required: 'Email is required' })}
                disabled={loginMutation.isPending}
                className='h-10'
              />
              {errors.email && <p className='text-sm text-red-500'>{errors.email.message}</p>}
            </div>
            <div className='space-y-2'>
              <Label htmlFor='password'>Password</Label>
              <Input
                id='password'
                type='password'
                placeholder='Enter your password'
                {...register('password', { required: 'Password is required' })}
                disabled={loginMutation.isPending}
                className='h-10'
              />
              {errors.password && <p className='text-sm text-red-500'>{errors.password.message}</p>}
            </div>
            <Button
              type='submit'
              className='h-10 w-full font-medium rounded-full'
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? <>Logging in...</> : 'Login'}
            </Button>
          </form>
          <div className='flex justify-center items-center gap-2 mt-2'>
            <p>Do not have an account?</p>
            <Link href='/register' className='text-blue-500'>
              Register here
            </Link>
          </div>
          <div className='bg-muted/50 text-muted-foreground mt-5 rounded-lg px-3 py-2 text-center text-xs'>
            <p className='text-foreground/80 font-medium'>Testing Credentials</p>
            <p>shohan@gmail.com / pass1234</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
