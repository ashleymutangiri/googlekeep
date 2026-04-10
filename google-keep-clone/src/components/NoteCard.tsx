import { useState, useRef, useEffect } from 'react';
import { Pin, Bell, PaintBucket, Image, Archive, MoreVertical, Trash2, Tag, X } from 'lucide-react';
import { Note } from '../types';
import { NOTE_COLORS } from '../constants';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

interface NoteCardProps {
  note: Note;
  isDarkMode: boolean;
  availableLabels: string[];
  onUpdate: (id: string, updates: Partial<Note>) => void;
  onDelete: (id: string) => void;
}

export function NoteCard({ note, isDarkMode, availableLabels, onUpdate, onDelete }: NoteCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showLabelPicker, setShowLabelPicker] = useState(false);
  const [showReminderPicker, setShowReminderPicker] = useState(false);
  
  const colorPickerRef = useRef<HTMLDivElement>(null);
  const labelPickerRef = useRef<HTMLDivElement>(null);
  const reminderPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (colorPickerRef.current && !colorPickerRef.current.contains(event.target as Node)) {
        setShowColorPicker(false);
      }
      if (labelPickerRef.current && !labelPickerRef.current.contains(event.target as Node)) {
        setShowLabelPicker(false);
      }
      if (reminderPickerRef.current && !reminderPickerRef.current.contains(event.target as Node)) {
        setShowReminderPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const colorObj = NOTE_COLORS.find((c) => c.name === note.color) || NOTE_COLORS[0];
  const bgColor = isDarkMode ? colorObj.darkValue : colorObj.value;

  const toggleLabel = (label: string) => {
    const currentTags = note.tags || [];
    if (currentTags.includes(label)) {
      onUpdate(note.id, { tags: currentTags.filter(l => l !== label) });
    } else {
      onUpdate(note.id, { tags: [...currentTags, label] });
    }
  };

  return (
    <div
      className="group relative rounded-lg border border-border transition-all duration-200 overflow-visible break-inside-avoid mb-4"
      style={{ backgroundColor: bgColor === 'transparent' ? 'var(--card-color)' : bgColor }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowColorPicker(false);
        setShowLabelPicker(false);
        setShowReminderPicker(false);
      }}
    >
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          {note.title && <h3 className="font-medium text-foreground text-base">{note.title}</h3>}
          <button
            onClick={() => onUpdate(note.id, { isPinned: !note.isPinned })}
            className={cn(
              "p-2 -mt-2 -mr-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-opacity",
              note.isPinned || isHovered ? "opacity-100" : "opacity-0"
            )}
          >
            <Pin className={cn("w-5 h-5 text-muted hover:text-foreground", note.isPinned && "fill-current text-foreground")} />
          </button>
        </div>
        
        {note.content && !note.isCheckboxList && (
          <div className="text-foreground text-sm whitespace-pre-wrap break-words">
            {note.content}
          </div>
        )}

        {note.isCheckboxList && note.checklist && (
          <div className="flex flex-col gap-1 mt-2">
            {note.checklist.map((item) => (
              <div key={item.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => {
                    const newChecklist = note.checklist!.map(i => i.id === item.id ? { ...i, checked: !i.checked } : i);
                    onUpdate(note.id, { checklist: newChecklist });
                  }}
                  className="w-4 h-4 rounded border-border text-foreground flex-shrink-0 cursor-pointer"
                />
                <span className={cn("text-sm text-foreground break-words", item.checked && "line-through text-muted")}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        )}

        {(note.reminder || (note.tags && note.tags.length > 0)) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {note.reminder && (
              <div className="flex items-center gap-1 bg-black/5 dark:bg-white/5 rounded-full px-2 py-1 text-xs text-foreground border border-border group/chip">
                <Bell className="w-3 h-3" />
                {format(new Date(note.reminder), 'MMM d, h:mm a')}
                <button 
                  onClick={() => onUpdate(note.id, { reminder: undefined })} 
                  className="ml-1 opacity-0 group-hover/chip:opacity-100 hover:text-red-500 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            {note.tags && note.tags.map(label => (
              <div key={label} className="flex items-center gap-1 bg-black/5 dark:bg-white/5 rounded-full px-2 py-1 text-xs text-foreground border border-border group/chip">
                {label}
                <button 
                  onClick={() => toggleLabel(label)} 
                  className="ml-1 opacity-0 group-hover/chip:opacity-100 hover:text-red-500 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div
        className={cn(
          "flex items-center justify-between px-2 py-1 transition-opacity duration-200",
          isHovered ? "opacity-100" : "opacity-0"
        )}
      >
        <div className="flex items-center gap-1 text-muted">
          <div className="relative" ref={reminderPickerRef}>
            <button 
              onClick={() => { setShowReminderPicker(!showReminderPicker); setShowColorPicker(false); setShowLabelPicker(false); }}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <Bell className="w-4 h-4" />
            </button>
            {showReminderPicker && (
              <div className="absolute bottom-full left-0 mb-1 p-3 bg-card border border-border rounded-lg shadow-xl z-50 flex flex-col gap-2">
                <span className="text-xs font-medium text-foreground">Pick date & time</span>
                <input 
                  type="datetime-local" 
                  value={note.reminder || ''}
                  onChange={e => {
                    onUpdate(note.id, { reminder: e.target.value });
                    setShowReminderPicker(false);
                  }}
                  className="bg-background border border-border rounded p-1 text-sm text-foreground"
                />
              </div>
            )}
          </div>
          
          <div className="relative" ref={colorPickerRef}>
            <button
              onClick={() => { setShowColorPicker(!showColorPicker); setShowReminderPicker(false); setShowLabelPicker(false); }}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <PaintBucket className="w-4 h-4" />
            </button>
            
            {showColorPicker && (
              <div className="absolute bottom-full left-0 mb-1 p-2 bg-card border border-border rounded-lg shadow-xl flex flex-wrap gap-1 w-36 z-50">
                {NOTE_COLORS.map((c) => (
                  <button
                    key={c.name}
                    className="w-6 h-6 rounded-full border border-border hover:scale-110 transition-transform"
                    style={{ backgroundColor: isDarkMode ? c.darkValue : c.value }}
                    onClick={() => {
                      onUpdate(note.id, { color: c.name });
                      setShowColorPicker(false);
                    }}
                    title={c.name}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="relative" ref={labelPickerRef}>
            <button 
              onClick={() => { setShowLabelPicker(!showLabelPicker); setShowColorPicker(false); setShowReminderPicker(false); }}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <Tag className="w-4 h-4" />
            </button>
            {showLabelPicker && (
              <div className="absolute bottom-full left-0 mb-1 p-2 bg-card border border-border rounded-lg shadow-xl z-50 min-w-[150px] max-h-48 overflow-y-auto">
                <span className="text-xs font-medium text-muted block mb-2 px-2">Label note</span>
                {availableLabels.length === 0 ? (
                  <span className="text-xs text-muted px-2">No labels available</span>
                ) : (
                  availableLabels.map(label => (
                    <label key={label} className="flex items-center gap-2 px-2 py-1 hover:bg-black/5 dark:hover:bg-white/5 rounded cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={(note.tags || []).includes(label)}
                        onChange={() => toggleLabel(label)}
                        className="rounded border-border"
                      />
                      <span className="text-sm text-foreground">{label}</span>
                    </label>
                  ))
                )}
              </div>
            )}
          </div>
          
          <button className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
            <Image className="w-4 h-4" />
          </button>
          <button className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
            <Archive className="w-4 h-4" />
          </button>
          <button 
            onClick={() => onDelete(note.id)}
            className="p-2 rounded-full hover:bg-red-500/10 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
