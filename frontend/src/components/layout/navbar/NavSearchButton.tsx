'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Route } from 'next';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function NavSearchButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    const target = (trimmed
      ? `/packages?q=${encodeURIComponent(trimmed)}`
      : '/packages') as Route;
    setOpen(false);
    setQuery('');
    router.push(target);
  }

  return (
    <div className="relative flex items-center">
      {open ? (
        <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tours or destinations..."
            aria-label="Search Sri Lanka tours and destinations"
            autoFocus
            className="h-8 w-44 sm:w-56 border-white/30 bg-white text-foreground placeholder:text-muted-foreground dark:bg-card dark:text-foreground"
          />
          <Button
            type="submit"
            size="icon-sm"
            variant="ghost"
            className="text-white hover:bg-white/15 hover:text-white"
            aria-label="Submit search"
          >
            <Search className="size-4" />
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            onClick={() => setOpen(false)}
            className="text-white hover:bg-white/15 hover:text-white"
            aria-label="Close search"
          >
            <X className="size-4" />
          </Button>
        </form>
      ) : (
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          onClick={() => setOpen(true)}
          className="text-white hover:bg-white/15 hover:text-white"
          aria-label="Open search"
        >
          <Search className="size-4" />
        </Button>
      )}
    </div>
  );
}
