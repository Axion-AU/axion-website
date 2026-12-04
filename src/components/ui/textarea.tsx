import * as React from 'react';

import { cn } from '@/lib/utils';

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        'flex min-h-32 w-full resize-y rounded-[4px] border border-rule-strong bg-chalk-raised px-3.5 py-3 text-base text-obsidian transition-colors placeholder:text-ink-soft/70 focus-visible:border-cobalt focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-orange-ink',
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
