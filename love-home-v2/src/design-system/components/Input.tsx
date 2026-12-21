import { clsx } from 'clsx';
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: ReactNode;
  iconRight?: ReactNode;
  label?: string;
  error?: string;
}

export function Input({ icon, iconRight, label, error, className, ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-[13px] font-medium text-ink-secondary mb-1.5 ml-1">
          {label}
        </label>
      )}
      <div
        className={clsx(
          'input-shell flex items-center gap-2.5 h-12 px-4 rounded-2xl',
          error && '!border-red-400',
          className
        )}
      >
        {icon && <span className="text-ink-muted flex-shrink-0">{icon}</span>}
        <input
          className="flex-1 min-w-0 bg-transparent outline-none text-[15px] text-ink-primary placeholder:text-ink-muted font-normal"
          {...props}
        />
        {iconRight && <span className="text-ink-muted flex-shrink-0">{iconRight}</span>}
      </div>
      {error && <p className="mt-1.5 ml-1 text-[12px] text-red-400">{error}</p>}
    </div>
  );
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function TextArea({ label, error, className, rows = 3, ...props }: TextAreaProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-[13px] font-medium text-ink-secondary mb-1.5 ml-1">
          {label}
        </label>
      )}
      <div
        className={clsx(
          'input-shell px-4 py-3 rounded-2xl',
          error && '!border-red-400',
          className
        )}
      >
        <textarea
          rows={rows}
          className="w-full resize-none bg-transparent outline-none text-[15px] text-ink-primary placeholder:text-ink-muted font-normal leading-snug"
          {...props}
        />
      </div>
      {error && <p className="mt-1.5 ml-1 text-[12px] text-red-400">{error}</p>}
    </div>
  );
}
