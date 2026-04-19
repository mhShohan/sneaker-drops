'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authApi } from '@/lib/api/auth';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FieldValues, useForm } from 'react-hook-form';
import { toast } from 'sonner';

export default function RegisterPage() {
  const router = useRouter();

  const registerMutation = useMutation({
    mutationFn: (data: any) => authApi.register(data),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: FieldValues) => {
    if (data.password !== data.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      await registerMutation.mutateAsync({
        email: data.email,
        username: data.username,
        password: data.password,
      });
      toast.success('Registration successful! Please log in.');
      router.replace('/login');
    } catch (err: unknown) {
      toast.error('Registration failed. Please check your credentials and try again.');
    }
  };

  return (
    <div className='page-pattern flex min-h-screen items-center justify-center p-4'>
      <Card className='shadow-card rounded-xl shadow-2xl md:shadow-card-hover w-full max-w-md border-0 transition-shadow'>
        <CardHeader className='pb-2 text-center'>
          <CardTitle className='text-2xl font-semibold tracking-tight'>Welcome</CardTitle>
          <CardDescription>Create an account to get started</CardDescription>
        </CardHeader>
        <CardContent className=''>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='email'>Email</Label>
              <Input
                id='email'
                placeholder='Enter your email'
                {...register('email', { required: 'Email is required' })}
                disabled={registerMutation.isPending}
                className='h-10'
              />
              {errors.email && <p className='text-sm text-red-500'>{errors.email.message}</p>}
            </div>
            <div className='space-y-2'>
              <Label htmlFor='username'>Username</Label>
              <Input
                id='username'
                placeholder='Enter your username'
                {...register('username', { required: 'Username is required' })}
                disabled={registerMutation.isPending}
                className='h-10'
              />
              {errors.username && <p className='text-sm text-red-500'>{errors.username.message}</p>}
            </div>
            <div className='space-y-2'>
              <Label htmlFor='password'>Password</Label>
              <Input
                id='password'
                type='password'
                placeholder='Enter your password'
                {...register('password', { required: 'Password is required' })}
                disabled={registerMutation.isPending}
                className='h-10'
              />
              {errors.password && <p className='text-sm text-red-500'>{errors.password.message}</p>}
            </div>
            <div className='space-y-2'>
              <Label htmlFor='confirmPassword'>Confirm Password</Label>
              <Input
                id='confirmPassword'
                type='password'
                placeholder='Confirm your password'
                {...register('confirmPassword', { required: 'Confirm Password is required' })}
                disabled={registerMutation.isPending}
                className='h-10'
              />
              {errors.confirmPassword && (
                <p className='text-sm text-red-500'>{errors.confirmPassword.message}</p>
              )}
            </div>
            <Button
              type='submit'
              className='h-10 w-full font-medium rounded-full'
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? <>Registering...</> : 'Register'}
            </Button>
          </form>

          <div className='flex justify-center items-center gap-2 mt-2'>
            <p>Already have an account?</p>
            <Link href='/login' className='text-blue-500'>
              Login here
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
