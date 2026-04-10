import { useState, useRef, useEffect, ChangeEvent, KeyboardEvent } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Image, CheckSquare, PaintBucket, Bell, Archive, MoreVertical, Undo, Redo, Pin, Trash2, Tag, X } from 'lucide-react';
import { Note, ChecklistItem } from '../types';
import { NOTE_COLORS } from '../constants';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

interface NoteInputProps {
  onAddNote: (note: Note) => void;
  isDarkMode: boolean;
  availableLabels: string[];
}

export function NoteInput({ onAddNote, isDarkMode, availableLabels }: NoteInputProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState(NOTE_COLORS[0]);
  const [isPinned, setIsPinned] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [isCheckboxList, setIsCheckboxList] = useState(false);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([{ id: uuidv4(), text: '', checked: false }]);
  
  const [reminder, setReminder] = useState<string>('');
  const [showReminderPicker, setShowReminderPicker] = useState(false);
  
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [showLabelPicker, setShowLabelPicker] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        handleClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [title, content, color, isPinned, isCheckboxList, checklist, reminder, selectedLabels]);

  const handleClose = () => {
    const validChecklist = checklist.filter(item => item.text.trim() !== '');
    if (title.trim() || content.trim() || (isCheckboxList && validChecklist.length > 0)) {
      onAddNote({
        id: uuidv4(),
        title: title.trim(),
        content: content.trim(),
        color: color.name,
        isPinned,
        tags: selectedLabels,
        reminder: reminder || undefined,
        createdAt: new Date().toISOString(),
        isCheckboxList,
        checklist: validChecklist,
      });
    }
    setIsExpanded(false);
    setTitle('');
    setContent('');
    setColor(NOTE_COLORS[0]);
    setIsPinned(false);
    setShowColorPicker(false);
    setIsCheckboxList(false);
    setChecklist([{ id: uuidv4(), text: '', checked: false }]);
    setReminder('');
    setShowReminderPicker(false);
    setSelectedLabels([]);
    setShowLabelPicker(false);
  };

  const handleContentChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    if (contentRef.current) {
      contentRef.current.style.height = 'auto';
      contentRef.current.style.height = `${contentRef.current.scrollHeight}px`;
    }
  };

  const handleChecklistChange = (id: string, text: string) => {
    setChecklist(checklist.map(item => item.id === id ? { ...item, text } : item));
  };

  const handleChecklistKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const newChecklist = [...checklist];
      newChecklist.splice(index + 1, 0, { id: uuidv4(), text: '', checked: false });
      setChecklist(newChecklist);
      setTimeout(() => {
        const inputs = containerRef.current?.querySelectorAll('input[type="text"].checklist-input');
        if (inputs && inputs[index + 1]) {
          (inputs[index + 1] as HTMLInputElement).focus();
        }
      }, 0);
    } else if (e.key === 'Backspace' && checklist[index].text === '' && checklist.length > 1) {
      e.preventDefault();
      const newChecklist = checklist.filter((_, i) => i !== index);
      setChecklist(newChecklist);
      setTimeout(() => {
        const inputs = containerRef.current?.querySelectorAll('input[type="text"].checklist-input');
        if (inputs && inputs[Math.max(0, index - 1)]) {
          (inputs[Math.max(0, index - 1)] as HTMLInputElement).focus();
        }
      }, 0);
    }
  };

  const handleChecklistToggle = (id: string) => {
    setChecklist(checklist.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const handleChecklistDelete = (id: string) => {
    setChecklist(checklist.filter(item => item.id !== id));
  };

  const toggleChecklistMode = () => {
    if (isCheckboxList) {
      const text = checklist.filter(i => i.text.trim() !== '').map(i => `${i.checked ? '[x]' : '[ ]'} ${i.text}`).join('\n');
      setContent(text);
      setIsCheckboxList(false);
    } else {
      const lines = content.split('\n').filter(l => l.trim() !== '');
      if (lines.length > 0) {
        setChecklist(lines.map(l => {
          const isChecked = l.startsWith('[x] ');
          const text = l.replace(/^\[[ x]\] /, '');
          return { id: uuidv4(), text, checked: isChecked };
        }));
      } else {
        setChecklist([{ id: uuidv4(), text: '', checked: false }]);
      }
      setIsCheckboxList(true);
    }
  };

  const toggleLabel = (label: string) => {
    if (selectedLabels.includes(label)) {
      setSelectedLabels(selectedLabels.filter(l => l !== label));
    } else {
      setSelectedLabels([...selectedLabels, label]);
    }
  };

  const bgColor = isDarkMode ? color.darkValue : color.value;

  return (
    <div className="max-w-2xl mx-auto my-8 px-4 relative z-20">
      <div
        ref={containerRef}
        className={cn(
          "rounded-lg border border-border shadow-md transition-all duration-300 overflow-visible",
          isExpanded ? "shadow-lg" : "hover:shadow-lg"
        )}
        style={{ backgroundColor: bgColor === 'transparent' ? 'var(--card-color)' : bgColor }}
      >
        {!isExpanded ? (
          <div
            className="flex items-center justify-between p-3 cursor-text"
            onClick={() => setIsExpanded(true)}
          >
            <span className="text-muted font-medium">Take a note...</span>
            <div className="flex items-center gap-4 text-muted">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsCheckboxList(true);
                  setIsExpanded(true);
                }}
                className="hover:text-foreground transition-colors p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5"
              >
                <CheckSquare className="w-5 h-5" />
              </button>
              <button className="hover:text-foreground transition-colors p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5"><Image className="w-5 h-5" /></button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="flex items-start justify-between p-4 pb-2">
              <input
                type="text"
                placeholder="Title"
                className="w-full bg-transparent border-none outline-none text-foreground font-medium text-lg placeholder:text-muted"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus={!isCheckboxList}
              />
              <button
                onClick={() => setIsPinned(!isPinned)}
                className={cn("p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors", isPinned ? "text-foreground" : "text-muted")}
              >
                <Pin className={cn("w-5 h-5", isPinned && "fill-current")} />
              </button>
            </div>
            
            {isCheckboxList ? (
              <div className="px-4 py-2 flex flex-col gap-2">
                {checklist.map((item, index) => (
                  <div key={item.id} className="flex items-center gap-2 group">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => handleChecklistToggle(item.id)}
                      className="w-4 h-4 rounded border-border text-foreground cursor-pointer"
                    />
                    <input
                      type="text"
                      placeholder={index === checklist.length - 1 ? "List item" : ""}
                      className={cn("checklist-input flex-1 bg-transparent border-none outline-none text-foreground text-sm", item.checked && "line-through text-muted")}
                      value={item.text}
                      onChange={(e) => handleChecklistChange(item.id, e.target.value)}
                      onKeyDown={(e) => handleChecklistKeyDown(e, index)}
                      autoFocus={index === checklist.length - 1 && isExpanded}
                    />
                    <button
                      onClick={() => handleChecklistDelete(item.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-muted hover:text-foreground transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-4 py-2">
                <textarea
                  ref={contentRef}
                  placeholder="Take a note..."
                  className="w-full bg-transparent border-none outline-none text-foreground resize-none overflow-hidden min-h-[40px] placeholder:text-muted text-sm"
                  value={content}
                  onChange={handleContentChange}
                  rows={1}
                />
              </div>
            )}

            {(reminder || selectedLabels.length > 0) && (
              <div className="px-4 py-2 flex flex-wrap gap-2">
                {reminder && (
                  <div className="flex items-center gap-1 bg-black/5 dark:bg-white/5 rounded-full px-3 py-1 text-xs text-foreground border border-border">
                    <Bell className="w-3 h-3" />
                    {format(new Date(reminder), 'MMM d, h:mm a')}
                    <button onClick={() => setReminder('')} className="ml-1 hover:text-red-500">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                {selectedLabels.map(label => (
                  <div key={label} className="flex items-center gap-1 bg-black/5 dark:bg-white/5 rounded-full px-3 py-1 text-xs text-foreground border border-border">
                    {label}
                    <button onClick={() => toggleLabel(label)} className="ml-1 hover:text-red-500">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between p-2">
              <div className="flex items-center gap-1 text-muted relative">
                <div className="relative">
                  <button 
                    onClick={() => { setShowReminderPicker(!showReminderPicker); setShowColorPicker(false); setShowLabelPicker(false); }}
                    className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  >
                    <Bell className="w-4 h-4" />
                  </button>
                  {showReminderPicker && (
                    <div className="absolute top-full left-0 mt-1 p-3 bg-card border border-border rounded-lg shadow-xl z-50 flex flex-col gap-2">
                      <span className="text-xs font-medium text-foreground">Pick date & time</span>
                      <input 
                        type="datetime-local" 
                        value={reminder}
                        onChange={e => setReminder(e.target.value)}
                        className="bg-background border border-border rounded p-1 text-sm text-foreground"
                      />
                    </div>
                  )}
                </div>
                
                <div className="relative">
                  <button 
                    onClick={() => { setShowColorPicker(!showColorPicker); setShowReminderPicker(false); setShowLabelPicker(false); }}
                    className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  >
                    <PaintBucket className="w-4 h-4" />
                  </button>
                  {showColorPicker && (
                    <div className="absolute top-full left-0 mt-1 p-2 bg-card border border-border rounded-lg shadow-xl flex flex-wrap gap-1 w-36 z-50">
                      {NOTE_COLORS.map((c) => (
                        <button
                          key={c.name}
                          className="w-6 h-6 rounded-full border border-border hover:scale-110 transition-transform"
                          style={{ backgroundColor: isDarkMode ? c.darkValue : c.value }}
                          onClick={() => {
                            setColor(c);
                            setShowColorPicker(false);
                          }}
                          title={c.name}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative">
                  <button 
                    onClick={() => { setShowLabelPicker(!showLabelPicker); setShowColorPicker(false); setShowReminderPicker(false); }}
                    className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  >
                    <Tag className="w-4 h-4" />
                  </button>
                  {showLabelPicker && (
                    <div className="absolute top-full left-0 mt-1 p-2 bg-card border border-border rounded-lg shadow-xl z-50 min-w-[150px] max-h-48 overflow-y-auto">
                      <span className="text-xs font-medium text-muted block mb-2 px-2">Label note</span>
                      {availableLabels.length === 0 ? (
                        <span className="text-xs text-muted px-2">No labels available</span>
                      ) : (
                        availableLabels.map(label => (
                          <label key={label} className="flex items-center gap-2 px-2 py-1 hover:bg-black/5 dark:hover:bg-white/5 rounded cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={selectedLabels.includes(label)}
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
                <button 
                  onClick={toggleChecklistMode}
                  className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  title={isCheckboxList ? "Hide checkboxes" : "Show checkboxes"}
                >
                  <CheckSquare className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <Archive className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={handleClose}
                className="px-6 py-2 text-sm font-medium text-foreground hover:bg-black/5 dark:hover:bg-white/5 rounded transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
