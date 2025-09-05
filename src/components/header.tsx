import { Feather } from 'lucide-react';

export function Header() {
  return (
    <header className="flex items-center h-16 px-4 border-b shrink-0 md:px-6 bg-card">
      <div className="flex items-center gap-3">
        <Feather className="w-6 h-6 text-primary" />
        <span className="text-xl font-bold font-headline text-primary">FeatherTrack</span>
      </div>
    </header>
  );
}
