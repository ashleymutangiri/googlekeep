import { Lightbulb, Bell, Archive, Trash2, Edit2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  isOpen: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Sidebar({ isOpen, activeTab, setActiveTab }: SidebarProps) {
  const navItems = [
    { id: 'notes', icon: Lightbulb, label: 'Notes' },
    { id: 'reminders', icon: Bell, label: 'Reminders' },
    { id: 'edit-labels', icon: Edit2, label: 'Edit labels' },
    { id: 'archive', icon: Archive, label: 'Archive' },
    { id: 'trash', icon: Trash2, label: 'Trash' },
  ];

  return (
    <aside
      className={cn(
        "fixed left-0 top-[65px] h-[calc(100vh-65px)] bg-background transition-all duration-300 ease-in-out z-40 overflow-hidden border-r border-transparent hover:border-border",
        isOpen ? "w-64 shadow-lg sm:shadow-none sm:relative" : "w-0 sm:w-[72px]"
      )}
    >
      <div className="py-2 flex flex-col gap-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "flex items-center w-full rounded-r-full py-3 px-6 transition-colors group",
              activeTab === item.id
                ? "bg-black/10 dark:bg-white/10 text-foreground"
                : "hover:bg-black/5 dark:hover:bg-white/5 text-foreground"
            )}
          >
            <item.icon className={cn("w-6 h-6 shrink-0", activeTab === item.id ? "text-foreground" : "text-muted")} />
            <span
              className={cn(
                "ml-6 whitespace-nowrap font-medium transition-opacity duration-300",
                isOpen ? "opacity-100" : "opacity-0 sm:opacity-0"
              )}
            >
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
}
