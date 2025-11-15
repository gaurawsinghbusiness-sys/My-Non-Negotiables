import React, { useState, useEffect, useRef, ChangeEvent, KeyboardEvent, FocusEvent } from 'react';
import ReactDOM from 'react-dom/client';

// --- TYPES ---
interface Note {
  id: string;
  text: string;
}

// --- UTILS ---
const uuid = () => crypto.randomUUID();

const LOCAL_STORAGE_KEY = 'nonNegotiablesApp.notes';

const initialData = {
    start: [
        { id: uuid(), text: 'I will take responsibility instead of making excuses.' },
    ],
    keep: [
        { id: uuid(), text: 'I listen before I interrupt.' },
    ],
    stop: [
        { id: uuid(), text: 'I will stop getting defensive when criticized.' },
    ],
};

// --- ICONS ---
const DeleteIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
);

const AddIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
);


// --- COMPONENTS ---

interface NoteItemProps {
  note: Note;
  onUpdate: (id: string, text: string) => void;
  onDelete: (id: string) => void;
}

const NoteItem: React.FC<NoteItemProps> = ({ note, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(note.text);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
    }
  }, [isEditing]);

  const handleSave = () => {
    if (editText.trim() !== note.text) {
      onUpdate(note.id, editText.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setEditText(note.text);
      setIsEditing(false);
    }
  };

  return (
    <li className="note-item">
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={editText}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setEditText(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          aria-label="Edit note"
        />
      ) : (
        <span className="note-item-content" onClick={() => setIsEditing(true)}>
          {note.text}
        </span>
      )}
      <button className="delete-btn" onClick={() => onDelete(note.id)} aria-label="Delete note">
        <DeleteIcon />
      </button>
    </li>
  );
};

interface NoteSectionProps {
  title: string;
  notes: Note[];
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
}

const NoteSection: React.FC<NoteSectionProps> = ({ title, notes, setNotes }) => {

  const handleAddNote = () => {
    const newNote: Note = { id: uuid(), text: 'New rule...' };
    setNotes(prevNotes => [...prevNotes, newNote]);
  };

  const handleUpdateNote = (id: string, text: string) => {
    if (text === '') {
        handleDeleteNote(id);
        return;
    }
    setNotes(prevNotes =>
      prevNotes.map(note => (note.id === id ? { ...note, text } : note))
    );
  };

  const handleDeleteNote = (id: string) => {
    setNotes(prevNotes => prevNotes.filter(note => note.id !== id));
  };

  return (
    <section className={`note-section ${title.toLowerCase()}`}>
      <div className="section-header">
        <h2>{title}</h2>
        <button className="add-btn" onClick={handleAddNote} aria-label={`Add new note to ${title} section`}>
          <AddIcon />
        </button>
      </div>
      <ul className="note-list">
        {notes.map(note => (
          <NoteItem
            key={note.id}
            note={note}
            onUpdate={handleUpdateNote}
            onDelete={handleDeleteNote}
          />
        ))}
      </ul>
    </section>
  );
};


const App = () => {
  const notesContainerRef = useRef<HTMLDivElement>(null);
  const [startNotes, setStartNotes] = useState<Note[]>([]);
  const [keepNotes, setKeepNotes] = useState<Note[]>([]);
  const [stopNotes, setStopNotes] = useState<Note[]>([]);
  
  // Load from localStorage on initial render
  useEffect(() => {
    try {
        const storedNotes = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (storedNotes) {
          const parsed = JSON.parse(storedNotes);
          setStartNotes(parsed.start || []);
          setKeepNotes(parsed.keep || []);
          setStopNotes(parsed.stop || []);
        } else {
            // Set initial data if nothing in storage
            setStartNotes(initialData.start);
            setKeepNotes(initialData.keep);
            setStopNotes(initialData.stop);
        }
    } catch (error) {
        console.error("Failed to load notes from localStorage", error);
        // Fallback to initial data on error
        setStartNotes(initialData.start);
        setKeepNotes(initialData.keep);
        setStopNotes(initialData.stop);
    }
  }, []);

  // Save to localStorage whenever notes change
  useEffect(() => {
    const notesToStore = {
      start: startNotes,
      keep: keepNotes,
      stop: stopNotes,
    };
    // Only store if there's something to store to avoid empty entries
    if (startNotes.length > 0 || keepNotes.length > 0 || stopNotes.length > 0) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(notesToStore));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  }, [startNotes, keepNotes, stopNotes]);

  const handleScreenshot = () => {
    const element = notesContainerRef.current;
    if (element && (window as any).html2canvas) {
      (window as any).html2canvas(element, { 
          backgroundColor: '#ffffff', // Set a white background for the capture
          scale: 2 // Increase resolution for better quality
      }).then((canvas: HTMLCanvasElement) => {
        const link = document.createElement('a');
        link.download = 'my-non-negotiables.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
      });
    } else {
        alert('Screenshot functionality is not available.');
        console.error("html2canvas not found or target element is missing.");
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>My Non-Negotiables</h1>
        <p>Your 1-Page List That Guides Your Life</p>
      </header>
      
      <div className="notes-container" ref={notesContainerRef}>
        <NoteSection title="START" notes={startNotes} setNotes={setStartNotes} />
        <NoteSection title="KEEP" notes={keepNotes} setNotes={setStopNotes} />
        <NoteSection title="STOP" notes={stopNotes} setNotes={setStopNotes} />
      </div>

      <div className="controls">
        <button className="screenshot-btn" onClick={handleScreenshot}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.776 48.776 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
            </svg>
            Download as Image
        </button>
      </div>
      <footer>
        <p>© Gauraw Singh</p>
      </footer>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);