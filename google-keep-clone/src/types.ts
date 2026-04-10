export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  color: string;
  isPinned: boolean;
  tags: string[];
  reminder?: string; // ISO date string
  createdAt: string;
  isCheckboxList?: boolean;
  checklist?: ChecklistItem[];
}
