import { ChevronDown } from 'lucide-react';
import { SelectHTMLAttributes, forwardRef } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  selectSize?: 'sm' | 'md';
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, id, selectSize = 'md', className = '', children, ...props }, ref) => {
    const selectId = id || props.name;
    const sizeStyles =
      selectSize === 'sm' ? 'py-1.5 pl-3 pr-8 text-xs' : 'py-2 pl-3.5 pr-10 text-sm';

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={selectId} className="block text-sm font-medium text-navy">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={`w-full appearance-none rounded-lg border bg-surface text-navy transition-colors focus:outline-none focus:ring-2 ${
              error
                ? 'border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-primary focus:ring-primary/20'
            } ${sizeStyles} ${className}`}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted ${
              selectSize === 'sm' ? 'right-2.5 h-3.5 w-3.5' : 'right-3 h-4 w-4'
            }`}
          />
        </div>
        {error && <p className="text-xs text-rose-600">{error}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';
