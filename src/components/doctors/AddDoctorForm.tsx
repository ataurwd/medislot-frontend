'use client';

import { Button, Card, ErrorBanner, Input, Select } from '@/components/common';
import { adminService } from '@/services/admin.service';
import { doctorsService } from '@/services/doctors.service';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

// Mirrors createDoctorSchema in the backend (doctors.validation.ts).
const addDoctorSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  specialization: z.string().trim().min(2, 'Choose a specialization').max(60),
  qualification: z.string().trim().min(2, 'Qualification is required').max(120),
  experience: z.coerce.number().int().min(0, 'Must be 0 or more').max(70),
  bio: z.string().trim().min(10, 'Bio must be at least 10 characters').max(1000),
  verified: z.boolean(),
});

type AddDoctorValues = z.infer<typeof addDoctorSchema>;

interface AddDoctorFormProps {
  onCreated: (doctorName: string) => void;
  onCancel: () => void;
}

export function AddDoctorForm({ onCreated, onCancel }: AddDoctorFormProps) {
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const { data: specialties = [] } = useQuery({
    queryKey: ['specialties'],
    queryFn: () => doctorsService.getSpecialties(),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddDoctorValues>({
    resolver: zodResolver(addDoctorSchema),
    defaultValues: { experience: 0, verified: true, specialization: '' },
  });

  const createMutation = useMutation({
    mutationFn: (values: AddDoctorValues) =>
      adminService.createDoctor({
        name: values.name,
        email: values.email,
        password: values.password,
        doctorProfile: {
          specialization: values.specialization,
          qualification: values.qualification,
          experience: values.experience,
          bio: values.bio,
          verificationStatus: values.verified ? 'verified' : 'pending',
        },
      }),
    onSuccess: (doctor) => {
      setServerError('');
      reset();
      queryClient.invalidateQueries({ queryKey: ['admin-doctors'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      onCreated(doctor.name);
    },
    onError: (err) => setServerError(err instanceof Error ? err.message : 'Failed to create doctor'),
  });

  return (
    <Card className="p-6">
      <h2 className="text-base font-semibold text-navy">Add a New Doctor</h2>
      <p className="mt-1 text-sm text-muted">
        The doctor signs in with this email and password. Share the password with them securely.
      </p>

      {serverError && (
        <div className="mt-4">
          <ErrorBanner message={serverError} />
        </div>
      )}

      <form
        onSubmit={handleSubmit((values) => createMutation.mutate(values))}
        className="mt-5 grid gap-4 sm:grid-cols-2"
        noValidate
      >
        <Input label="Full Name" placeholder="Dr. Sadia Karim" error={errors.name?.message} {...register('name')} />
        <Input
          label="Email"
          type="email"
          autoComplete="off"
          placeholder="doctor@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            className="pr-10"
            error={errors.password?.message}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-[34px] text-muted hover:text-navy"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {specialties.length > 0 ? (
          <Select label="Specialization" error={errors.specialization?.message} {...register('specialization')}>
            <option value="">Select a specialty</option>
            {specialties.map((specialty) => (
              <option key={specialty._id} value={specialty.name}>
                {specialty.name}
              </option>
            ))}
          </Select>
        ) : (
          <Input
            label="Specialization"
            placeholder="e.g. Cardiology"
            error={errors.specialization?.message}
            {...register('specialization')}
          />
        )}

        <Input
          label="Qualification"
          placeholder="MBBS, FCPS"
          error={errors.qualification?.message}
          {...register('qualification')}
        />
        <Input
          label="Years of Experience"
          type="number"
          min={0}
          max={70}
          error={errors.experience?.message}
          {...register('experience')}
        />

        <div className="sm:col-span-2">
          <label htmlFor="add-doctor-bio" className="mb-1.5 block text-sm font-medium text-navy">
            Professional Bio
          </label>
          <textarea
            id="add-doctor-bio"
            rows={3}
            className="w-full rounded-xl border border-slate-300 bg-surface p-3 text-sm text-navy focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            {...register('bio')}
          />
          {errors.bio && <p className="mt-1 text-xs text-rose-600">{errors.bio.message}</p>}
        </div>

        <label className="flex items-center gap-2 text-sm text-navy sm:col-span-2">
          <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-primary" {...register('verified')} />
          Mark as verified (patients can book this doctor right away)
        </label>

        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button type="submit" isLoading={createMutation.isPending}>
            <UserPlus className="h-4 w-4" />
            Create Doctor
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
