// Media/Photo types for audit documentation

// Photo categories for organization
export type PhotoCategory =
  | "general"
  | "nameplate" // Equipment nameplate/sticker (HVAC)
  | "condition"
  | "deficiency";

// Modules that support photos
export type MediaModule =
  | "buildingMetadata"
  | "buildingEnvelope"
  | "hvacSystems"
  | "lightingSystems";

// Individual photo record
export interface AuditPhoto {
  id: string;
  blobUrl: string; // URL.createObjectURL() result
  fileName: string;
  caption: string;
  category: PhotoCategory;
  module: MediaModule;
  equipmentId: string | null; // Links to HVACEquipment.id or LightingZone.id
  timestamp: string; // ISO timestamp
}

// Module-level media collection
export interface ModuleMedia {
  photos: AuditPhoto[];
}

// Category labels for UI
export const PHOTO_CATEGORY_LABELS: Record<PhotoCategory, string> = {
  general: "General",
  nameplate: "Nameplate",
  condition: "Condition",
  deficiency: "Deficiency",
};

// Category colors for badges
export const PHOTO_CATEGORY_COLORS: Record<PhotoCategory, string> = {
  general: "bg-blue-100 text-blue-800 border-blue-200",
  nameplate: "bg-purple-100 text-purple-800 border-purple-200",
  condition: "bg-amber-100 text-amber-800 border-amber-200",
  deficiency: "bg-red-100 text-red-800 border-red-200",
};
