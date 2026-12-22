'use client';

import { Badge, Button, Card, Input } from '@/components/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  email: z.string().trim().email('Please enter a valid email address'),
  subject: z.string().trim().min(3, 'Please enter a subject').max(120),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(1000),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async () => {
    setSubmitted(true);
    reset();
  };

  return (
    <main className="bg-gradient-to-b from-mint-soft/30 via-background to-lavender/30">
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="max-w-2xl">
          <Badge variant="primary">Get in Touch</Badge>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Contact & Support
          </h1>
          <p className="mt-3 text-base text-muted">
            Have questions about booking an appointment, doctor verification, or your account?
            Reach out to the MediSlot support team.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <Card className="p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-navy">Email Support</h2>
                  <p className="mt-1 text-sm text-muted">support@medislot.local</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mint-soft text-mint-dark">
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-navy">Helpline</h2>
                  <p className="mt-1 text-sm text-muted">+880 1700-000000</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lavender text-primary-dark">
                  <Clock className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-navy">Support Hours</h2>
                  <p className="mt-1 text-sm text-muted">Saturday – Thursday, 9:00 AM – 8:00 PM</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-navy">Head Office</h2>
                  <p className="mt-1 text-sm text-muted">Banani, Dhaka 1213, Bangladesh</p>
                </div>
              </div>
            </Card>
          </div>

          <Card className="p-6 sm:p-8 lg:col-span-7">
            <h2 className="text-xl font-bold text-navy">Send us a Message</h2>
            <p className="mt-1 text-sm text-muted">
              Fill out the form below and our team will respond promptly.
            </p>

            {submitted && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-mint bg-mint-soft px-4 py-3 text-sm font-medium text-mint-dark">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Thank you! Your message has been received by our support team.
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Your Name"
                  placeholder="Sarah Ahmed"
                  error={errors.name?.message}
                  {...register('name')}
                />
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="you@example.com"
                  error={errors.email?.message}
                  {...register('email')}
                />
              </div>

              <Input
                label="Subject"
                placeholder="Appointment inquiry or support request"
                error={errors.subject?.message}
                {...register('subject')}
              />

              <div>
                <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-navy">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  placeholder="Write your message here..."
                  className="w-full rounded-xl border border-slate-300 bg-surface p-3.5 text-sm text-navy placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  {...register('message')}
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>
                )}
              </div>

              <Button type="submit" size="lg" isLoading={isSubmitting}>
                <Send className="h-4 w-4" />
                Send Message
              </Button>
            </form>
          </Card>
        </div>
      </section>
    </main>
  );
}
