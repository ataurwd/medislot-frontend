import { Badge, Button, Card } from '@/components/common';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-mint-soft/70 via-background to-lavender/80 px-6 py-16">
      <div className="mx-auto max-w-4xl">
        <Card className="p-8 sm:p-10">
          <Badge variant="primary">MediSlot Platform</Badge>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Your health is our priority.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted">
            Better Healthcare, Without the Wait. Browse verified doctors, pick an available time
            slot, and book your appointment in seconds.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button>Book Appointment</Button>
            <Button variant="mint">Find Doctors</Button>
            <Button variant="outline">Patient Login</Button>
          </div>
        </Card>
      </div>
    </main>
  );
}
