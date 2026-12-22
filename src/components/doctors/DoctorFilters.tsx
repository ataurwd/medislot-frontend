'use client';

import { Button, Input } from '@/components/common';
import { Specialty } from '@/types';
import { Search } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface DoctorFiltersProps {
  search: string;
  specialty: string;
  sort: string;
  specialties: Specialty[];
  onApply: (filters: { search: string; specialty: string; sort: string }) => void;
  onReset: () => void;
}

export function DoctorFilters({
  search,
  specialty,
  sort,
  specialties,
  onApply,
  onReset,
}: DoctorFiltersProps) {
  const [searchValue, setSearchValue] = useState(search);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onApply({ search: searchValue.trim(), specialty, sort });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-slate-200/70 bg-surface p-4 shadow-sm lg:flex-row lg:items-end"
    >
      <div className="min-w-0 flex-1">
        <Input
          label="Search Doctor"
          placeholder="Search by name, qualification, or bio..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
        />
      </div>

      <div className="w-full lg:w-48">
        <label htmlFor="specialty-filter" className="mb-1.5 block text-sm font-medium text-navy">
          Specialty
        </label>
        <select
          id="specialty-filter"
          value={specialty}
          onChange={(e) => onApply({ search: searchValue.trim(), specialty: e.target.value, sort })}
          className="w-full rounded-lg border border-slate-300 bg-surface px-3.5 py-2 text-sm text-navy focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="">All Specialties</option>
          {specialties.map((item) => (
            <option key={item._id} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      <div className="w-full lg:w-44">
        <label htmlFor="sort-filter" className="mb-1.5 block text-sm font-medium text-navy">
          Sort By
        </label>
        <select
          id="sort-filter"
          value={sort}
          onChange={(e) => onApply({ search: searchValue.trim(), specialty, sort: e.target.value })}
          className="w-full rounded-lg border border-slate-300 bg-surface px-3.5 py-2 text-sm text-navy focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="newest">Newest</option>
          <option value="experience">Most Experienced</option>
        </select>
      </div>

      <div className="flex shrink-0 gap-2">
        <Button type="submit" size="md">
          <Search className="h-4 w-4" />
          Search
        </Button>
        {(search || specialty || sort !== 'newest') && (
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => {
              setSearchValue('');
              onReset();
            }}
          >
            Reset
          </Button>
        )}
      </div>
    </form>
  );
}
