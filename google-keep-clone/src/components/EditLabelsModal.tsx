import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';

interface EditLabelsModalProps {
  isOpen: boolean;
  onClose: () => void;
  labels: string[];
  onAddLabel: (label: string) => void;
  onDeleteLabel: (label: string) => void;
  onUpdateLabel: (oldLabel: string, newLabel: string) => void;
}

export function EditLabelsModal({ isOpen, onClose, labels, onAddLabel, onDeleteLabel, onUpdateLabel }: EditLabelsModalProps) {
  const [newLabel, setNewLabel] = useState('');
  const [editingLabel, setEditingLabel] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card w-full max-w-xs rounded-lg shadow-xl p-4 border border-border">
        <h2 className="text-lg font-medium mb-4 text-foreground">Edit labels</h2>
        
        <div className="flex items-center gap-2 mb-4 border-b border-border pb-2">
          <Plus className="w-5 h-5 text-muted" />
          <input 
            type="text" 
            placeholder="Create new label" 
            className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted"
            value={newLabel}
            onChange={e => setNewLabel(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && newLabel.trim()) {
                onAddLabel(newLabel.trim());
                setNewLabel('');
              }
            }}
          />
          {newLabel.trim() && (
            <button onClick={() => { onAddLabel(newLabel.trim()); setNewLabel(''); }}>
              <Check className="w-5 h-5 text-foreground" />
            </button>
          )}
        </div>

        <div className="max-h-64 overflow-y-auto flex flex-col gap-2">
          {labels.map(label => (
            <div key={label} className="flex items-center gap-2 group">
              <button onClick={() => onDeleteLabel(label)} className="text-muted hover:text-red-500">
                <Trash2 className="w-4 h-4" />
              </button>
              {editingLabel === label ? (
                <input 
                  type="text"
                  className="flex-1 bg-transparent outline-none text-sm border-b border-foreground text-foreground"
                  value={editValue}
                  onChange={e => setEditValue(e.target.value)}
                  onBlur={() => {
                    if (editValue.trim() && editValue !== label) {
                      onUpdateLabel(label, editValue.trim());
                    }
                    setEditingLabel(null);
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      if (editValue.trim() && editValue !== label) {
                        onUpdateLabel(label, editValue.trim());
                      }
                      setEditingLabel(null);
                    }
                  }}
                  autoFocus
                />
              ) : (
                <span 
                  className="flex-1 text-sm cursor-pointer text-foreground"
                  onClick={() => { setEditingLabel(label); setEditValue(label); }}
                >
                  {label}
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end border-t border-border pt-4">
          <button onClick={onClose} className="px-4 py-2 hover:bg-black/5 dark:hover:bg-white/5 rounded font-medium text-foreground transition-colors">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
