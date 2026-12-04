import * as React from 'react';

import { cn } from '@/lib/utils';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      className={cn(
        'flex h-12 w-full rounded-[4px] border border-rule-strong bg-chalk-raised px-3.5 py-2.5 text-base text-obsidian transition-colors placeholder:text-ink-soft/70 focus-visible:border-cobalt focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-orange-ink',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
