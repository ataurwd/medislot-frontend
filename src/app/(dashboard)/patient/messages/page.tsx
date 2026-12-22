'use client';

import { MessagingWorkspace } from '@/components/chat/MessagingWorkspace';
import { LoadingSkeleton } from '@/components/common';
import { Suspense } from 'react';

export default function PatientMessagesPage() {
  return (
    <Suspense fallback={<LoadingSkeleton className="h-96" />}>
      <MessagingWorkspace />
    </Suspense>
  );
}
