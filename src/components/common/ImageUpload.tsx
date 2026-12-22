'use client';

import { Button } from '@/components/common';
import { uploadToImgBB } from '@/lib/uploadImage';
import { Camera, Trash2, Upload } from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';

interface ImageUploadProps {
  label?: string;
  value?: string;
  onChange: (url: string) => void;
  fallbackName?: string;
}

export function ImageUpload({
  label = 'Profile Photo',
  value,
  onChange,
  fallbackName = 'User',
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const initials = fallbackName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const url = await uploadToImgBB(file);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-medium text-navy">{label}</label>}

      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-primary-soft text-sm font-bold text-primary">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt={fallbackName} className="h-full w-full object-cover" />
          ) : (
            initials || <Camera className="h-5 w-5" />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            isLoading={uploading}
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            {value ? 'Change Photo' : 'Upload Photo'}
          </Button>

          {value && !uploading && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onChange('')}
              aria-label="Remove photo"
            >
              <Trash2 className="h-4 w-4 text-rose-600" />
            </Button>
          )}
        </div>
      </div>

      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
