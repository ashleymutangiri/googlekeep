/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { NoteInput } from './components/NoteInput';
import { NoteGrid } from './components/NoteGrid';
import { EditLabelsModal } from './components/EditLabelsModal';
import { Note } from './types';
import { Lightbulb, Bell } from 'lucide-react';

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('notes');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [notes, setNotes] = useState<Note[]>([]);
  const [labels, setLabels] = useState<string[]>([]);
  const [isEditLabelsModalOpen, setIsEditLabelsModalOpen] = useState(false);

  // Load notes, theme, and labels from local storage on mount
  useEffect(() => {
    const savedNotes = localStorage.getItem('keep-notes');
    if (savedNotes) {
      try {
        setNotes(JSON.parse(savedNotes));
      } catch (e) {
        console.error('Failed to parse notes from local storage');
      }
    }

    const savedLabels = localStorage.getItem('keep-labels');
    if (savedLabels) {
      try {
        setLabels(JSON.parse(savedLabels));
      } catch (e) {
        console.error('Failed to parse labels from local storage');
      }
    }

    const savedTheme = localStorage.getItem('keep-theme');
    if (savedTheme === 'light') {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    } else {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Save notes to local storage whenever they change
  useEffect(() => {
    localStorage.setItem('keep-notes', JSON.stringify(notes));
  }, [notes]);

  // Save labels to local storage whenever they change
  useEffect(() => {
    localStorage.setItem('keep-labels', JSON.stringify(labels));
  }, [labels]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('keep-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('keep-theme', 'light');
    }
  };

  const handleAddNote = (note: Note) => {
    setNotes([note, ...notes]);
  };

  const handleUpdateNote = (id: string, updates: Partial<Note>) => {
    setNotes(notes.map((note) => (note.id === id ? { ...note, ...updates } : note)));
  };

  const handleDeleteNote = (id: string) => {
    setNotes(notes.filter((note) => note.id !== id));
  };

  const handleReorderNotes = (reorderedNotes: Note[]) => {
    if (!searchQuery) {
      setNotes(reorderedNotes);
    }
  };

  const handleAddLabel = (label: string) => {
    if (!labels.includes(label)) {
      setLabels([...labels, label]);
    }
  };

  const handleDeleteLabel = (label: string) => {
    setLabels(labels.filter(l => l !== label));
    // Remove label from all notes
    setNotes(notes.map(note => ({
      ...note,
      tags: (note.tags || []).filter(t => t !== label)
    })));
  };

  const handleUpdateLabel = (oldLabel: string, newLabel: string) => {
    if (labels.includes(newLabel)) return; // Prevent duplicates
    setLabels(labels.map(l => l === oldLabel ? newLabel : l));
    // Update label in all notes
    setNotes(notes.map(note => ({
      ...note,
      tags: (note.tags || []).map(t => t === oldLabel ? newLabel : t)
    })));
  };

  // Handle sidebar tab clicks
  const handleTabClick = (tabId: string) => {
    if (tabId === 'edit-labels') {
      setIsEditLabelsModalOpen(true);
    } else {
      setActiveTab(tabId);
    }
  };

  const filteredNotes = notes.filter((note) => {
    if (activeTab === 'reminders' && !note.reminder) return false;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query) ||
        (note.checklist && note.checklist.some(item => item.text.toLowerCase().includes(query)))
      );
    }
    return true;
  });

  const pinnedNotes = filteredNotes.filter((note) => note.isPinned);
  const unpinnedNotes = filteredNotes.filter((note) => !note.isPinned);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <Navbar
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
      />
      
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar isOpen={isSidebarOpen} activeTab={activeTab} setActiveTab={handleTabClick} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          {activeTab === 'notes' && !searchQuery && (
            <NoteInput onAddNote={handleAddNote} isDarkMode={isDarkMode} availableLabels={labels} />
          )}

          {filteredNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-muted mt-20">
              {activeTab === 'reminders' ? (
                <>
                  <Bell className="w-32 h-32 mb-4 opacity-20" />
                  <p className="text-xl font-medium">Notes with upcoming reminders appear here</p>
                </>
              ) : (
                <>
                  <Lightbulb className="w-32 h-32 mb-4 opacity-20" />
                  <p className="text-xl font-medium">Notes you add appear here</p>
                </>
              )}
            </div>
          ) : (
            <div className="max-w-[1600px] mx-auto mt-8">
              {pinnedNotes.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-xs font-medium text-muted uppercase tracking-wider mb-4 ml-2">Pinned</h2>
                  <NoteGrid
                    notes={pinnedNotes}
                    isDarkMode={isDarkMode}
                    availableLabels={labels}
                    onUpdateNote={handleUpdateNote}
                    onDeleteNote={handleDeleteNote}
                    onReorderNotes={(reordered) => {
                      if (!searchQuery && activeTab === 'notes') {
                        const newNotes = [...reordered, ...unpinnedNotes];
                        setNotes(newNotes);
                      }
                    }}
                  />
                </div>
              )}

              {pinnedNotes.length > 0 && unpinnedNotes.length > 0 && (
                <h2 className="text-xs font-medium text-muted uppercase tracking-wider mb-4 ml-2">Others</h2>
              )}

              {unpinnedNotes.length > 0 && (
                <NoteGrid
                  notes={unpinnedNotes}
                  isDarkMode={isDarkMode}
                  availableLabels={labels}
                  onUpdateNote={handleUpdateNote}
                  onDeleteNote={handleDeleteNote}
                  onReorderNotes={(reordered) => {
                    if (!searchQuery && activeTab === 'notes') {
                      const newNotes = [...pinnedNotes, ...reordered];
                      setNotes(newNotes);
                    }
                  }}
                />
              )}
            </div>
          )}
        </main>
      </div>

      <EditLabelsModal 
        isOpen={isEditLabelsModalOpen}
        onClose={() => setIsEditLabelsModalOpen(false)}
        labels={labels}
        onAddLabel={handleAddLabel}
        onDeleteLabel={handleDeleteLabel}
        onUpdateLabel={handleUpdateLabel}
      />
    </div>
  );
}
