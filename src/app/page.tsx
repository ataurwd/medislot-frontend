import { Badge, Button, Card } from '@/components/common';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background px-6 py-16">
      <div className="mx-auto max-w-4xl">
        <Card className="p-8">
          <Badge variant="teal">MediSlot Platform</Badge>
          <h1 className="mt-4 text-3xl font-bold text-navy sm:text-4xl">
            Better Healthcare, Without the Wait.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted">
            Phase 0 foundation is configured with Next.js App Router, TypeScript, Tailwind CSS
            design tokens, TanStack Query, and Axios cookie-based authentication.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button>Find Doctors</Button>
            <Button variant="outline">Patient Login</Button>
          </div>
        </Card>
      </div>
    </main>
  );
}
