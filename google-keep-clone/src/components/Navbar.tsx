import { Menu, Search, Sun, Moon, Settings } from 'lucide-react';
import { cn } from '../lib/utils';

interface NavbarProps {
  toggleSidebar: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export function Navbar({ toggleSidebar, searchQuery, setSearchQuery, isDarkMode, toggleDarkMode }: NavbarProps) {
  return (
    <header className="flex items-center justify-between px-4 py-2 border-b border-border bg-background sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar} className="p-3 rounded-full hover:bg-card-hover transition-colors">
          <Menu className="w-6 h-6 text-muted" />
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xl font-medium text-foreground hidden sm:block">Google Keep</span>
        </div>
      </div>

      <div className="flex-1 max-w-2xl px-4">
        <div className="flex items-center bg-card-hover rounded-lg px-4 py-2 focus-within:bg-background focus-within:shadow focus-within:ring-1 focus-within:ring-border transition-all">
          <Search className="w-5 h-5 text-muted mr-3" />
          <input
            type="text"
            placeholder="Search"
            className="bg-transparent border-none outline-none w-full text-foreground placeholder:text-muted"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={toggleDarkMode} className="p-3 rounded-full hover:bg-card-hover transition-colors">
          {isDarkMode ? <Sun className="w-6 h-6 text-muted" /> : <Moon className="w-6 h-6 text-muted" />}
        </button>
      </div>
    </header>
  );
}
