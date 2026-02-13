"use client";

import { cn } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

interface RepeatableSectionProps {
  title: string;
  items: { id: string }[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  renderItem: (item: { id: string }, index: number) => React.ReactNode;
  addLabel?: string;
  emptyMessage?: string;
  className?: string;
  maxItems?: number;
}

export function RepeatableSection({
  title,
  items,
  onAdd,
  onRemove,
  renderItem,
  addLabel = "Add Item",
  emptyMessage = "No items added yet.",
  className,
  maxItems,
}: RepeatableSectionProps) {
  const canAdd = maxItems === undefined || items.length < maxItems;

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-foreground">{title}</h4>
        {canAdd && (
          <button
            type="button"
            onClick={onAdd}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium",
              "bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            )}
          >
            <Plus className="h-4 w-4" />
            {addLabel}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm border border-dashed rounded-lg">
          {emptyMessage}
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="relative border rounded-lg p-4 bg-card"
            >
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                className={cn(
                  "absolute top-3 right-3 p-1.5 rounded-md",
                  "text-muted-foreground hover:text-destructive hover:bg-destructive/10",
                  "transition-colors"
                )}
                aria-label="Remove item"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <div className="pr-10">{renderItem(item, index)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
