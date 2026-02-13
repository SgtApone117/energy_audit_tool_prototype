"use client";

import { useState, useRef } from "react";
import { ImagePlus, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAudit } from "@/lib/audit-context";
import { generateId } from "@/lib/audit-types";
import type { MediaModule, PhotoCategory, AuditPhoto } from "@/lib/audit-types";
import { PHOTO_CATEGORY_LABELS } from "@/lib/audit-types";
import { PhotoThumbnail } from "./PhotoThumbnail";
import { PhotoViewer } from "./PhotoViewer";

interface MediaManagerProps {
  module: MediaModule;
  equipmentId?: string;
  equipmentLabel?: string;
  allowedCategories?: PhotoCategory[];
  showNameplateButton?: boolean; // HVAC only
  maxPhotos?: number;
}

const DEFAULT_CATEGORIES: PhotoCategory[] = ["general", "condition", "deficiency"];

export function MediaManager({
  module,
  equipmentId,
  equipmentLabel,
  allowedCategories = DEFAULT_CATEGORIES,
  showNameplateButton = false,
  maxPhotos = 20,
}: MediaManagerProps) {
  const { addPhoto, removePhoto, updatePhotoCaption, getPhotosForModule } = useAudit();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<PhotoCategory>(
    allowedCategories[0] || "general"
  );
  const [viewerPhoto, setViewerPhoto] = useState<AuditPhoto | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  // Get photos for this module/equipment
  const photos = getPhotosForModule(module, equipmentId);

  const handleFileSelect = (category: PhotoCategory) => {
    setSelectedCategory(category);
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    // Check max photos limit
    if (photos.length >= maxPhotos) {
      alert(`Maximum of ${maxPhotos} photos allowed.`);
      return;
    }

    const file = files[0];

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    // Create blob URL for preview
    const blobUrl = URL.createObjectURL(file);

    // Create photo record
    const newPhoto: AuditPhoto = {
      id: generateId(),
      blobUrl,
      fileName: file.name,
      caption: "",
      category: selectedCategory,
      module,
      equipmentId: equipmentId || null,
      timestamp: new Date().toISOString(),
    };

    addPhoto(newPhoto);

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDeletePhoto = (photoId: string) => {
    if (confirm("Delete this photo?")) {
      removePhoto(photoId);
    }
  };

  const handleViewPhoto = (photo: AuditPhoto) => {
    setViewerPhoto(photo);
    setIsViewerOpen(true);
  };

  const handleUpdateCaption = (caption: string) => {
    if (viewerPhoto) {
      updatePhotoCaption(viewerPhoto.id, caption);
      // Update local state to reflect change
      setViewerPhoto({ ...viewerPhoto, caption });
    }
  };

  // Build categories including nameplate if applicable
  const categories = showNameplateButton
    ? [...new Set(["nameplate", ...allowedCategories])]
    : allowedCategories;

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-medium text-foreground">
            Photos
            {photos.length > 0 && (
              <span className="text-muted-foreground ml-1">({photos.length})</span>
            )}
          </h4>
          {equipmentLabel && (
            <span className="text-xs text-muted-foreground">- {equipmentLabel}</span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {showNameplateButton && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleFileSelect("nameplate")}
              disabled={photos.length >= maxPhotos}
              className="text-xs"
            >
              <Camera className="w-3.5 h-3.5 mr-1" />
              Capture Nameplate
            </Button>
          )}

          {/* Add Photo Dropdown */}
          <div className="relative group">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={photos.length >= maxPhotos}
              className="text-xs"
            >
              <ImagePlus className="w-3.5 h-3.5 mr-1" />
              Add Photo
            </Button>

            {/* Dropdown Menu */}
            <div className="absolute right-0 top-full mt-1 w-36 bg-background border rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
              {categories
                .filter((cat): cat is PhotoCategory => cat !== "nameplate" || !showNameplateButton)
                .map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleFileSelect(category)}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors first:rounded-t-md last:rounded-b-md"
                  >
                    {PHOTO_CATEGORY_LABELS[category]}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Photo Grid or Empty State */}
      {photos.length === 0 ? (
        <div className="py-6 text-center border border-dashed rounded-lg">
          <ImagePlus className="w-8 h-8 mx-auto text-muted-foreground/50 mb-2" />
          <p className="text-sm text-muted-foreground">
            No photos yet. Click &quot;Add Photo&quot; to upload.
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {photos.map((photo) => (
            <PhotoThumbnail
              key={photo.id}
              photo={photo}
              onDelete={() => handleDeletePhoto(photo.id)}
              onClick={() => handleViewPhoto(photo)}
            />
          ))}
        </div>
      )}

      {/* Photo Viewer Modal */}
      <PhotoViewer
        photo={viewerPhoto}
        isOpen={isViewerOpen}
        onClose={() => {
          setIsViewerOpen(false);
          setViewerPhoto(null);
        }}
        onUpdateCaption={handleUpdateCaption}
      />
    </div>
  );
}
