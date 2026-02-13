/**
 * Store and load audit input state without a database.
 * Uses localStorage keyed by jobId. Optional validation via Zod schemas.
 *
 * Usage:
 * - In AuditProvider: pass initialData from loadAuditData(jobId) and call
 *   saveAuditData(jobId, auditData) when data changes (e.g. debounced).
 * - For full persistence, wire saveAuditData to a useEffect that runs when
 *   auditData or isDirty changes.
 */

import type { AuditData } from "./audit-types";
import { createEmptyAuditData } from "./audit-types";
import { parseAuditData } from "./audit-schemas";

const STORAGE_KEY_PREFIX = "energy_audit:";

function storageKey(jobId: string): string {
  return `${STORAGE_KEY_PREFIX}${jobId}`;
}

/**
 * Save audit data to localStorage. Serializes AuditData to JSON.
 * Does not persist blob URLs (in-memory only); omit or clear them before save if needed.
 */
export function saveAuditData(jobId: string, data: AuditData): void {
  if (typeof window === "undefined") return;

  const toSave = {
    ...data,
    lastUpdated: data.lastUpdated.toISOString(),
    media: {
      photos: data.media.photos.map((p) => ({
        ...p,
        blobUrl: undefined, // Don't persist blob URLs; they're invalid after reload
      })),
    },
  };

  try {
    window.localStorage.setItem(storageKey(jobId), JSON.stringify(toSave));
  } catch (e) {
    console.warn("audit-storage: save failed", e);
  }
}

export interface LoadAuditDataOptions {
  /** If true, validate with Zod and merge with empty audit on failure. Default true. */
  validate?: boolean;
}

/**
 * Load audit data from localStorage. Returns null if not found or invalid.
 * When validate is true, uses Zod to parse; invalid data returns null.
 * When validate is false, uses JSON parse only (faster, no schema check).
 */
export function loadAuditData(
  jobId: string,
  options: LoadAuditDataOptions = { validate: true }
): AuditData | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(storageKey(jobId));
    if (raw === null) return null;

    const parsed = JSON.parse(raw) as unknown;

    if (options.validate !== false) {
      const result = parseAuditData(parsed);
      if (!result.success) {
        console.warn("audit-storage: validation failed", result.error.flatten());
        return null;
      }
      const data = result.data;
      return {
        ...data,
        lastUpdated: data.lastUpdated instanceof Date ? data.lastUpdated : new Date(data.lastUpdated),
        media: {
          photos: data.media.photos.map((p) => ({
            id: p.id,
            module: p.module as AuditData["media"]["photos"][0]["module"],
            category: (p as { category?: string }).category ?? "general",
            equipmentId: p.equipmentId ?? null,
            caption: p.caption,
            blobUrl: "", // Not persisted; restored as empty
            fileName: (p as { fileName?: string }).fileName ?? "",
            timestamp: (p as { timestamp?: string }).timestamp ?? new Date().toISOString(),
          })),
        },
      } as AuditData;
    }

    // No validation: trust shape and restore dates
    const data = parsed as AuditData;
    data.lastUpdated = new Date(data.lastUpdated as unknown as string);
    return data;
  } catch (e) {
    console.warn("audit-storage: load failed", e);
    return null;
  }
}

/**
 * Remove stored audit data for a job (e.g. when starting fresh).
 */
export function clearAuditData(jobId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(storageKey(jobId));
  } catch (e) {
    console.warn("audit-storage: clear failed", e);
  }
}

/**
 * Get initial audit data for a job: from localStorage if present and valid,
 * otherwise createEmptyAuditData(jobId). Use this as initialData for AuditProvider.
 */
export function getInitialAuditData(
  jobId: string,
  options: LoadAuditDataOptions = { validate: true }
): AuditData {
  const stored = loadAuditData(jobId, options);
  return stored ?? createEmptyAuditData(jobId);
}
