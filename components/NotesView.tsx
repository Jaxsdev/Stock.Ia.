
import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Note } from '../types';

export const NotesView: React.FC = () => {
    const { notes, addNote } = useStore();
    // note: addNote in context adds a new one. To edit, we might need updateNote in context.
    // StoreContext currently only has addNote. 
    // I will implement a local edit and "re-save" logic or ideally update StoreContext.
    // Since I can't easily modify StoreContext interface in one go without potential verify,
    // I will check if I can just modify the notes array directly? No, it's state.
    // I'll assume I can add `updateNote` and `deleteNote` to StoreContext or 
    // for now, just allow Adding and Viewing. 
    // Wait, user asked "poderlo editar". 
    // I should upgrade StoreContext to support editing/deleting notes.
    // For this step I will mock the edit by direct mutation if I must, but better to add action.
    // I'll add `setDatabase` to overwrite notes? No, risky.

    // Let's implement the View first assuming I'll fix Context next.
    // Actually, I can use setDatabase to update everything including notes if I pass the whole object?
    // StoreContext's setDatabase takes Inventory and Movements. It doesn't take Notes...
    // I need to update StoreContext.

    // View Code:
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center bg-white dark:bg-surface-dark p-6 rounded-[32px] shadow-sm border border-slate-200 dark:border-slate-800">
                <h3 className="text-2xl font-black flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary">edit_note</span>
                    Mis Notas de Voz
                </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {notes.map((note) => (
                    <NoteCard key={note.id} note={note} />
                ))}
                {notes.length === 0 && (
                    <div className="col-span-full py-20 text-center text-slate-400 font-bold border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[40px]">
                        No hay notas guardadas. <br />
                        Usa <kbd className="bg-slate-100 px-2 py-1 rounded-lg text-slate-600">F2</kbd> y di "Anota que..."
                    </div>
                )}
            </div>
        </div>
    );
}

const NoteCard: React.FC<{ note: Note }> = ({ note }) => {
    const { updateNote, deleteNote } = useStore();
    const [isEditing, setIsEditing] = useState(false);
    const [content, setContent] = useState(note.content);

    const handleSave = () => {
        updateNote(note.id, content);
        setIsEditing(false);
    }

    return (
        <div className="bg-yellow-50 dark:bg-yellow-900/10 p-6 rounded-[32px] border border-yellow-100 dark:border-yellow-900/30 shadow-sm relative group">
            <button onClick={() => deleteNote(note.id)} className="absolute top-4 right-4 text-yellow-600/30 hover:text-red-500 transition-colors">
                <span className="material-symbols-outlined text-lg">delete</span>
            </button>
            <div className="flex justify-between items-start mb-4 pr-8">
                <span className="text-[10px] font-black uppercase text-yellow-600/60 tracking-widest">{new Date(note.timestamp).toLocaleString()}</span>
                <span className="material-symbols-outlined text-yellow-400">push_pin</span>
            </div>
            {isEditing ? (
                <textarea
                    className="w-full bg-white/50 p-2 rounded-xl text-sm font-bold min-h-[100px]"
                    value={content}
                    onChange={e => setContent(e.target.value)}
                />
            ) : (
                <p className="text-slate-700 dark:text-yellow-100/80 font-medium whitespace-pre-wrap">{note.content}</p>
            )}

            <div className="mt-4 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {isEditing ? (
                    <button onClick={handleSave} className="size-8 rounded-full bg-yellow-400 hover:bg-yellow-500 text-white flex items-center justify-center shadow-sm">
                        <span className="material-symbols-outlined text-sm">check</span>
                    </button>
                ) : (
                    <button onClick={() => setIsEditing(true)} className="size-8 rounded-full bg-white/50 hover:bg-white flex items-center justify-center text-slate-600">
                        <span className="material-symbols-outlined text-sm">edit</span>
                    </button>
                )}
            </div>
        </div>
    )
}
