'use client';

import { Badge, Button, Card, ErrorBanner, ImageUpload, Input } from '@/components/common';
import { useAuth } from '@/providers/AuthProvider';
import { doctorsService } from '@/services/doctors.service';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const doctorProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  avatar: z.string().trim().url('Must be a valid URL').optional().or(z.literal('')),
  specialization: z.string().trim().min(2).max(60),
  qualification: z.string().trim().min(2).max(120),
  experience: z.coerce.number().int().min(0).max(70),
  bio: z.string().trim().min(10).max(1000),
});

type DoctorProfileFormValues = z.infer<typeof doctorProfileSchema>;

export default function DoctorProfilePage() {
  const { user, setUser } = useAuth();
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<DoctorProfileFormValues>({
    resolver: zodResolver(doctorProfileSchema),
    defaultValues: {
      name: user?.name || '',
      avatar: user?.avatar || '',
      specialization: user?.doctorProfile?.specialization || '',
      qualification: user?.doctorProfile?.qualification || '',
      experience: user?.doctorProfile?.experience ?? 0,
      bio: user?.doctorProfile?.bio || '',
    },
  });

  const avatarValue = watch('avatar');

  const onSubmit = async (values: DoctorProfileFormValues) => {
    if (!user) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const updated = await doctorsService.updateDoctorProfile(user._id, {
        name: values.name,
        avatar: values.avatar,
        doctorProfile: {
          specialization: values.specialization,
          qualification: values.qualification,
          experience: values.experience,
          bio: values.bio,
        },
      });
      setUser(updated);
      setSuccessMsg('Doctor profile updated successfully.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update profile');
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Badge variant="mint">Doctor Settings</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">Professional Profile</h1>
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
            fallbackName={user?.name || 'Doctor'}
            onChange={(url) => setValue('avatar', url, { shouldDirty: true })}
          />

          <Input label="Full Name" error={errors.name?.message} {...register('name')} />
          <Input
            label="Specialization"
            error={errors.specialization?.message}
            {...register('specialization')}
          />
          <Input
            label="Qualifications"
            error={errors.qualification?.message}
            {...register('qualification')}
          />
          <Input
            label="Years of Experience"
            type="number"
            error={errors.experience?.message}
            {...register('experience')}
          />

          <div>
            <label htmlFor="doctor-bio" className="mb-1.5 block text-sm font-medium text-navy">
              Professional Bio
            </label>
            <textarea
              id="doctor-bio"
              rows={4}
              className="w-full rounded-xl border border-slate-300 bg-surface p-3 text-sm text-navy focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              {...register('bio')}
            />
            {errors.bio && <p className="mt-1 text-xs text-rose-600">{errors.bio.message}</p>}
          </div>

          <Button type="submit" isLoading={isSubmitting}>
            Save Profile
          </Button>
        </form>
      </Card>
    </div>
  );
}
