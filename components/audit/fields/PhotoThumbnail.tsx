"use client";

import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AuditPhoto } from "@/lib/audit-types";
import { PHOTO_CATEGORY_LABELS, PHOTO_CATEGORY_COLORS } from "@/lib/audit-types";

interface PhotoThumbnailProps {
  photo: AuditPhoto;
  onDelete: () => void;
  onClick: () => void;
}

export function PhotoThumbnail({ photo, onDelete, onClick }: PhotoThumbnailProps) {
  return (
    <div className="relative group">
      {/* Thumbnail Container */}
      <button
        type="button"
        onClick={onClick}
        className="relative w-20 h-20 rounded-lg overflow-hidden border border-border bg-muted/50 hover:border-primary/50 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
      >
        {/* Image */}
        <img
          src={photo.blobUrl}
          alt={photo.caption || photo.fileName}
          className="w-full h-full object-cover"
        />

        {/* Category Badge */}
        <div
          className={cn(
            "absolute bottom-0 left-0 right-0 px-1 py-0.5 text-[10px] font-medium text-center truncate border-t",
            PHOTO_CATEGORY_COLORS[photo.category]
          )}
        >
          {PHOTO_CATEGORY_LABELS[photo.category]}
        </div>
      </button>

      {/* Delete Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/90 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring"
        aria-label="Delete photo"
      >
        <X className="w-3 h-3" />
      </button>

      {/* Caption (shown below) */}
      {photo.caption && (
        <p className="mt-1 text-[10px] text-muted-foreground text-center truncate w-20">
          {photo.caption}
        </p>
      )}
    </div>
  );
}
