"use client";

import { useState } from "react";
import { useAudit } from "@/lib/audit-context";
import { Plus, StickyNote, Trash2 } from "lucide-react";

export function AuditNotes() {
  const { refineData, addNote, removeNote } = useAudit();
  const notes = refineData.notes;
  const [newNoteContent, setNewNoteContent] = useState("");

  const handleAddNote = () => {
    if (newNoteContent.trim()) {
      addNote("general", newNoteContent.trim());
      setNewNoteContent("");
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Audit Notes</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Additional observations and notes from the audit
        </p>
      </div>

      {/* Add note form */}
      <div className="space-y-3">
        <textarea
          value={newNoteContent}
          onChange={(e) => setNewNoteContent(e.target.value)}
          placeholder="Add a new note..."
          className="w-full min-h-[100px] px-3 py-2 text-sm rounded-md border border-input bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 resize-none"
        />
        <button
          onClick={handleAddNote}
          disabled={!newNoteContent.trim()}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="h-4 w-4" />
          Add Note
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg">
          <StickyNote className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-1">
            No notes yet
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Add notes to capture observations, reminders, or additional context from the audit.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notes.map((note) => (
            <div
              key={note.id}
              className="p-4 border rounded-lg bg-card"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground whitespace-pre-wrap">
                    {note.content}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {formatDate(note.createdAt)}
                    {note.section !== "general" && ` • ${note.section}`}
                  </p>
                </div>
                <button
                  onClick={() => removeNote(note.id)}
                  className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"
                  title="Delete note"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
