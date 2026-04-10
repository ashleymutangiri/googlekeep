import { Menu, Search, Sun, Moon, Settings, RefreshCw, Grid, List } from "lucide-react";

interface HeaderProps {
  toggleSidebar: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  isListView: boolean;
  toggleListView: () => void;
}

export function Header({
  toggleSidebar,
  searchQuery,
  setSearchQuery,
  isDarkMode,
  toggleDarkMode,
  isListView,
  toggleListView,
}: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-4 py-2 border-b border-border bg-background sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-3 rounded-full hover:bg-card-hover transition-colors"
        >
          <Menu className="w-6 h-6 text-muted" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-yellow-400 rounded-md flex items-center justify-center">
            <span className="text-white font-bold text-xl">K</span>
          </div>
          <span className="text-xl font-medium text-foreground hidden sm:block">Keep</span>
        </div>
      </div>

      <div className="flex-1 max-w-2xl px-4">
        <div className="flex items-center bg-card-hover rounded-lg px-4 py-2 focus-within:bg-background focus-within:shadow-md focus-within:border-transparent border border-transparent transition-all">
          <Search className="w-5 h-5 text-muted mr-3" />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent border-none outline-none text-foreground placeholder:text-muted"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button className="p-3 rounded-full hover:bg-card-hover transition-colors hidden sm:block">
          <RefreshCw className="w-5 h-5 text-muted" />
        </button>
        <button
          onClick={toggleListView}
          className="p-3 rounded-full hover:bg-card-hover transition-colors hidden sm:block"
        >
          {isListView ? (
            <Grid className="w-5 h-5 text-muted" />
          ) : (
            <List className="w-5 h-5 text-muted" />
          )}
        </button>
        <button className="p-3 rounded-full hover:bg-card-hover transition-colors hidden sm:block">
          <Settings className="w-5 h-5 text-muted" />
        </button>
        <button
          onClick={toggleDarkMode}
          className="p-3 rounded-full hover:bg-card-hover transition-colors"
        >
          {isDarkMode ? (
            <Sun className="w-5 h-5 text-muted" />
          ) : (
            <Moon className="w-5 h-5 text-muted" />
          )}
        </button>
        <div className="w-8 h-8 rounded-full bg-blue-500 ml-2 flex items-center justify-center text-white font-medium">
          U
        </div>
      </div>
    </header>
  );
}
