'use client';

import { Button, Input, Select } from '@/components/common';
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
        <Select
          id="specialty-filter"
          label="Specialty"
          value={specialty}
          onChange={(e) => onApply({ search: searchValue.trim(), specialty: e.target.value, sort })}
        >
          <option value="">All Specialties</option>
          {specialties.map((item) => (
            <option key={item._id} value={item.name}>
              {item.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="w-full lg:w-44">
        <Select
          id="sort-filter"
          label="Sort By"
          value={sort}
          onChange={(e) => onApply({ search: searchValue.trim(), specialty, sort: e.target.value })}
        >
          <option value="newest">Newest</option>
          <option value="experience">Most Experienced</option>
        </Select>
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
