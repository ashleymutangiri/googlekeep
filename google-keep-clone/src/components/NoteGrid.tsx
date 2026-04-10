import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Note } from '../types';
import { NoteCard } from './NoteCard';

interface NoteGridProps {
  notes: Note[];
  isDarkMode: boolean;
  availableLabels: string[];
  onUpdateNote: (id: string, updates: Partial<Note>) => void;
  onDeleteNote: (id: string) => void;
  onReorderNotes: (reorderedNotes: Note[]) => void;
}

export function NoteGrid({ notes, isDarkMode, availableLabels, onUpdateNote, onDeleteNote, onReorderNotes }: NoteGridProps) {
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(notes);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    onReorderNotes(items);
  };

  if (notes.length === 0) {
    return null;
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="notes" direction="horizontal" isDropDisabled={false}>
        {(provided) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 mx-auto w-full"
          >
            {notes.map((note, index) => (
              // @ts-ignore
              <Draggable key={note.id} draggableId={note.id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    style={{
                      ...provided.draggableProps.style,
                      opacity: snapshot.isDragging ? 0.8 : 1,
                    }}
                  >
                    <NoteCard
                      note={note}
                      isDarkMode={isDarkMode}
                      availableLabels={availableLabels}
                      onUpdate={onUpdateNote}
                      onDelete={onDeleteNote}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
