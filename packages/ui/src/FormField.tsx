import React, { useId } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from './utils';

interface FieldWrapperProps {
  label?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  children: (id: string, describedBy: string) => React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FieldWrapperProps> = ({
  label,
  helperText,
  error,
  required,
  children,
  className,
}) => {
  const id = useId();
  const helperId = `${id}-helper`;
  const errorId = `${id}-error`;

  const describedBy = [error ? errorId : null, helperText ? helperId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cn('group flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={id}
          className="text-caption font-medium text-text flex items-center gap-1 select-none transition-colors duration-fast ease-out group-focus-within:text-accent-ink"
        >
          <span>{label}</span>
          {required && (
            <span className="text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children(id, describedBy)}
      {helperText && !error && (
        <p id={helperId} className="text-caption text-text-subtle">
          {helperText}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="ps-error-enter text-caption font-medium text-danger flex items-center gap-1.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'w-full min-h-[44px] h-11 px-3 rounded-md text-body transition-colors duration-fast ease-out',
          'bg-surface text-text border border-border-control',
          'placeholder:text-text-subtle',
          'focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent',
          error && 'border-danger focus:ring-danger focus:border-danger',
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          'w-full p-3 rounded-md text-body transition-colors duration-fast ease-out resize-y min-h-[120px]',
          'bg-surface text-text border border-border-control',
          'placeholder:text-text-subtle',
          'focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent',
          error && 'border-danger focus:ring-danger focus:border-danger',
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          'w-full min-h-[44px] h-11 px-3 rounded-md text-body transition-colors duration-fast ease-out cursor-pointer',
          'bg-surface text-text border border-border-control',
          'focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent',
          error && 'border-danger focus:ring-danger focus:border-danger',
          className
        )}
        {...props}
      >
        {children}
      </select>
    );
  }
);
Select.displayName = 'Select';
