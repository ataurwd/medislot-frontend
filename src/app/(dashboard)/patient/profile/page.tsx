'use client';

import { Badge, Button, Card, ErrorBanner, ImageUpload, Input } from '@/components/common';
import { useAuth } from '@/providers/AuthProvider';
import { usersService } from '@/services/users.service';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  avatar: z.string().trim().url('Must be a valid URL').optional().or(z.literal('')),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function PatientProfilePage() {
  const { user, setUser } = useAuth();
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      avatar: user?.avatar || '',
    },
  });

  const avatarValue = watch('avatar');

  const onSubmit = async (values: ProfileFormValues) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const updated = await usersService.updateProfile(values);
      setUser(updated);
      setSuccessMsg('Profile updated successfully.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update profile');
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Badge variant="primary">Account Settings</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">My Profile</h1>
      </div>

      <Card className="p-6">
        {errorMsg && (
          <div className="mb-4">
            <ErrorBanner message={errorMsg} />
          </div>
        )}
        {successMsg && (
          <div className="mb-4 rounded-xl border border-mint bg-mint-soft px-4 py-3 text-sm font-medium text-mint-dark">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <ImageUpload
            label="Profile Photo"
            value={avatarValue}
            fallbackName={user?.name || 'Patient'}
            onChange={(url) => setValue('avatar', url, { shouldDirty: true })}
          />

          <Input label="Email Address" value={user?.email || ''} disabled />

          <Input label="Full Name" error={errors.name?.message} {...register('name')} />

          <Button type="submit" isLoading={isSubmitting}>
            Save Changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
