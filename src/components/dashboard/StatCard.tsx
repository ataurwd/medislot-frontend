import { Card } from '@/components/common';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  tone?: 'primary' | 'mint' | 'lavender' | 'amber';
}

const toneClasses: Record<NonNullable<StatCardProps['tone']>, string> = {
  primary: 'bg-primary-soft text-primary',
  mint: 'bg-mint-soft text-mint-dark',
  lavender: 'bg-lavender text-primary-dark',
  amber: 'bg-amber-100 text-amber-700',
};

export function StatCard({ title, value, icon: Icon, tone = 'primary' }: StatCardProps) {
  return (
    <Card className="flex items-center justify-between p-5">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{title}</p>
        <p className="mt-1.5 text-2xl font-bold text-navy">{value}</p>
      </div>
      <span className={`flex h-11 w-11 items-center justify-center rounded-full ${toneClasses[tone]}`}>
        <Icon className="h-5 w-5" />
      </span>
    </Card>
  );
}
