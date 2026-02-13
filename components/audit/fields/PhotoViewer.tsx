"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { AuditPhoto } from "@/lib/audit-types";
import { PHOTO_CATEGORY_LABELS, PHOTO_CATEGORY_COLORS } from "@/lib/audit-types";
import { cn } from "@/lib/utils";

interface PhotoViewerProps {
  photo: AuditPhoto | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateCaption: (caption: string) => void;
}

export function PhotoViewer({
  photo,
  isOpen,
  onClose,
  onUpdateCaption,
}: PhotoViewerProps) {
  const [caption, setCaption] = useState(photo?.caption || "");

  // Sync caption when photo changes
  useEffect(() => {
    setCaption(photo?.caption || "");
  }, [photo]);

  if (!photo) return null;

  const handleCaptionBlur = () => {
    if (caption !== photo.caption) {
      onUpdateCaption(caption);
    }
  };

  const formattedDate = new Date(photo.timestamp).toLocaleString();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="truncate">{photo.fileName}</span>
            <Badge
              className={cn(
                "shrink-0",
                PHOTO_CATEGORY_COLORS[photo.category]
              )}
            >
              {PHOTO_CATEGORY_LABELS[photo.category]}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Image Display */}
          <div className="relative w-full max-h-[60vh] overflow-hidden rounded-lg bg-muted">
            <img
              src={photo.blobUrl}
              alt={photo.caption || photo.fileName}
              className="w-full h-full object-contain"
            />
          </div>

          {/* Caption Input */}
          <div>
            <label
              htmlFor="photo-caption"
              className="text-sm font-medium text-foreground mb-1.5 block"
            >
              Caption
            </label>
            <Input
              id="photo-caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              onBlur={handleCaptionBlur}
              placeholder="Add a caption for this photo..."
            />
          </div>

          {/* Metadata */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>Added: {formattedDate}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
