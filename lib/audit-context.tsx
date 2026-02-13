"use client";

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import type {
  AuditData,
  AuditSection,
  AuditTab,
  RefineSection,
  RefineData,
  ReportDraft,
  Measure,
  UtilityEntry,
  ConcernEntry,
  AuditPhoto,
  MediaModule,
  ECM,
  EngineRunResult,
  EngineInputSummary,
} from "./audit-types";
import {
  createEmptyAuditData,
  createEmptyHVACEquipment,
  createEmptyLightingZone,
  createEmptyRefineData,
  createEmptyReportDraft,
  createEmptyMeasure,
  createEmptyUtilityEntry,
  createEmptyConcernEntry,
  generateId,
} from "./audit-types";
import { runRecommendationEngine, buildInputSummary } from "./recommendation-engine";
import { getAllSectionCompletion, getOverallCompletion } from "./audit-completion";
import type { ReportSectionId } from "./report-sections";

// Field path type for tracking focused field
export type FieldPath = string;

interface AuditContextValue {
  // Audit data
  auditData: AuditData;
  setAuditData: React.Dispatch<React.SetStateAction<AuditData>>;

  // Field update helper
  updateField: <T>(path: string, value: T) => void;

  // Tab navigation
  activeTab: AuditTab;
  setActiveTab: (tab: AuditTab) => void;

  // Active section (within Input tab)
  activeSection: AuditSection;
  setActiveSection: (section: AuditSection) => void;

  // Active refine section (within Refine tab)
  activeRefineSection: RefineSection;
  setActiveRefineSection: (section: RefineSection) => void;

  // Refine data
  refineData: RefineData;
  setRefineData: React.Dispatch<React.SetStateAction<RefineData>>;

  // Refine data CRUD helpers
  addRecommendedMeasure: () => void;
  updateRecommendedMeasure: (id: string, data: Partial<Measure>) => void;
  removeRecommendedMeasure: (id: string) => void;
  declineMeasure: (id: string, reason: string) => void;
  addDeclinedMeasure: () => void;
  removeDeclinedMeasure: (id: string) => void;
  restoreMeasure: (id: string) => void;
  addNote: (section: string, content: string) => void;
  updateNote: (id: string, content: string) => void;
  removeNote: (id: string) => void;

  // Focused field for help panel
  focusedField: FieldPath | null;
  setFocusedField: (field: FieldPath | null) => void;

  // Section completion tracking (0–100 per section)
  sectionCompletion: Record<AuditSection, number>;
  /** Overall audit input completion 0–100 */
  overallCompletion: number;

  // Repeatable section helpers
  addHVACEquipment: () => void;
  removeHVACEquipment: (id: string) => void;
  addLightingZone: () => void;
  removeLightingZone: (id: string) => void;

  // Utility entry helpers
  addUtilityEntry: (type: "electricity" | "gas" | "water") => void;
  removeUtilityEntry: (type: "electricity" | "gas" | "water", index: number) => void;
  updateUtilityEntry: (type: "electricity" | "gas" | "water", index: number, data: Partial<UtilityEntry>) => void;

  // Concern helpers
  addConcern: () => void;
  removeConcern: (id: string) => void;
  updateConcern: (id: string, field: keyof ConcernEntry, value: string) => void;

  // Photo/Media helpers
  addPhoto: (photo: AuditPhoto) => void;
  removePhoto: (photoId: string) => void;
  updatePhotoCaption: (photoId: string, caption: string) => void;
  getPhotosForModule: (module: MediaModule, equipmentId?: string) => AuditPhoto[];

  // Recommendation Engine state
  engineResult: EngineRunResult | null;
  runEngine: () => void;
  toggleECMAccepted: (ecmId: string) => void;
  acceptAllECMs: () => void;
  declineAllECMs: () => void;

  // Dirty state
  isDirty: boolean;
  setIsDirty: (dirty: boolean) => void;

  // Report draft (editable report content; display/PDF only, does not affect calculations)
  reportDraft: ReportDraft;
  setReportDraft: React.Dispatch<React.SetStateAction<ReportDraft>>;
  updateReportDraft: (partial: Partial<ReportDraft>) => void;

  // Active report section (Snugg-style: Cover, Concerns, Energy Use, etc.)
  activeReportSection: ReportSectionId;
  setActiveReportSection: (section: ReportSectionId) => void;
}

const AuditContext = createContext<AuditContextValue | undefined>(undefined);

interface AuditProviderProps {
  children: React.ReactNode;
  jobId: string;
  initialData?: AuditData;
}

export function AuditProvider({ children, jobId, initialData }: AuditProviderProps) {
  const [auditData, setAuditData] = useState<AuditData>(
    initialData ?? createEmptyAuditData(jobId)
  );
  const [activeTab, setActiveTab] = useState<AuditTab>("input");
  const [activeSection, setActiveSection] = useState<AuditSection>("buildingMetadata");
  const [activeRefineSection, setActiveRefineSection] = useState<RefineSection>("recommendedMeasures");
  const [refineData, setRefineData] = useState<RefineData>(createEmptyRefineData());
  const [reportDraft, setReportDraft] = useState<ReportDraft>(createEmptyReportDraft());
  const [activeReportSection, setActiveReportSection] = useState<ReportSectionId>("cover");
  const [focusedField, setFocusedField] = useState<FieldPath | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [engineResult, setEngineResult] = useState<EngineRunResult | null>(null);

  const updateReportDraft = useCallback((partial: Partial<ReportDraft>) => {
    setReportDraft((prev) => ({ ...prev, ...partial }));
    setIsDirty(true);
  }, []);

  // Recommendation Engine actions
  const runEngine = useCallback(() => {
    const ecms = runRecommendationEngine(auditData);
    const inputSummary = buildInputSummary(auditData);
    setEngineResult({
      ecms,
      ranAt: new Date(),
      inputSummary,
    });
  }, [auditData]);

  const toggleECMAccepted = useCallback((ecmId: string) => {
    setEngineResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        ecms: prev.ecms.map((ecm) =>
          ecm.id === ecmId ? { ...ecm, accepted: !ecm.accepted } : ecm
        ),
      };
    });
  }, []);

  const acceptAllECMs = useCallback(() => {
    setEngineResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        ecms: prev.ecms.map((ecm) => ({ ...ecm, accepted: true })),
      };
    });
  }, []);

  const declineAllECMs = useCallback(() => {
    setEngineResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        ecms: prev.ecms.map((ecm) => ({ ...ecm, accepted: false })),
      };
    });
  }, []);

  // Generic field update helper using dot notation path
  const updateField = useCallback(<T,>(path: string, value: T) => {
    setAuditData((prev) => {
      const newData = { ...prev };
      const keys = path.split(".");
      let current: Record<string, unknown> = newData;

      for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (current[key] && typeof current[key] === "object") {
          current[key] = { ...(current[key] as Record<string, unknown>) };
          current = current[key] as Record<string, unknown>;
        }
      }

      current[keys[keys.length - 1]] = value;
      newData.lastUpdated = new Date();
      return newData;
    });
    setIsDirty(true);
  }, []);

  // HVAC equipment helpers
  const addHVACEquipment = useCallback(() => {
    setAuditData((prev) => ({
      ...prev,
      hvacSystems: {
        ...prev.hvacSystems,
        equipmentInventory: [
          ...prev.hvacSystems.equipmentInventory,
          createEmptyHVACEquipment(),
        ],
      },
      lastUpdated: new Date(),
    }));
    setIsDirty(true);
  }, []);

  const removeHVACEquipment = useCallback((id: string) => {
    setAuditData((prev) => ({
      ...prev,
      hvacSystems: {
        ...prev.hvacSystems,
        equipmentInventory: prev.hvacSystems.equipmentInventory.filter(
          (eq) => eq.id !== id
        ),
      },
      lastUpdated: new Date(),
    }));
    setIsDirty(true);
  }, []);

  // Lighting zone helpers
  const addLightingZone = useCallback(() => {
    setAuditData((prev) => ({
      ...prev,
      lightingSystems: {
        ...prev.lightingSystems,
        zones: [...prev.lightingSystems.zones, createEmptyLightingZone()],
      },
      lastUpdated: new Date(),
    }));
    setIsDirty(true);
  }, []);

  const removeLightingZone = useCallback((id: string) => {
    setAuditData((prev) => ({
      ...prev,
      lightingSystems: {
        ...prev.lightingSystems,
        zones: prev.lightingSystems.zones.filter((zone) => zone.id !== id),
      },
      lastUpdated: new Date(),
    }));
    setIsDirty(true);
  }, []);

  // Utility entry helpers
  const addUtilityEntry = useCallback((type: "electricity" | "gas" | "water") => {
    setAuditData((prev) => ({
      ...prev,
      utilityBaseline: {
        ...prev.utilityBaseline,
        [type]: [...prev.utilityBaseline[type], createEmptyUtilityEntry()],
      },
      lastUpdated: new Date(),
    }));
    setIsDirty(true);
  }, []);

  const removeUtilityEntry = useCallback((type: "electricity" | "gas" | "water", index: number) => {
    setAuditData((prev) => ({
      ...prev,
      utilityBaseline: {
        ...prev.utilityBaseline,
        [type]: prev.utilityBaseline[type].filter((_, i) => i !== index),
      },
      lastUpdated: new Date(),
    }));
    setIsDirty(true);
  }, []);

  const updateUtilityEntry = useCallback(
    (type: "electricity" | "gas" | "water", index: number, data: Partial<UtilityEntry>) => {
      setAuditData((prev) => ({
        ...prev,
        utilityBaseline: {
          ...prev.utilityBaseline,
          [type]: prev.utilityBaseline[type].map((entry, i) =>
            i === index ? { ...entry, ...data } : entry
          ),
        },
        lastUpdated: new Date(),
      }));
      setIsDirty(true);
    },
    []
  );

  // Concern helpers
  const addConcern = useCallback(() => {
    setAuditData((prev) => ({
      ...prev,
      concerns: {
        entries: [...prev.concerns.entries, createEmptyConcernEntry()],
      },
      lastUpdated: new Date(),
    }));
    setIsDirty(true);
  }, []);

  const removeConcern = useCallback((id: string) => {
    setAuditData((prev) => ({
      ...prev,
      concerns: {
        entries: prev.concerns.entries.filter((c) => c.id !== id),
      },
      lastUpdated: new Date(),
    }));
    setIsDirty(true);
  }, []);

  const updateConcern = useCallback((id: string, field: keyof ConcernEntry, value: string) => {
    setAuditData((prev) => ({
      ...prev,
      concerns: {
        entries: prev.concerns.entries.map((c) =>
          c.id === id ? { ...c, [field]: value } : c
        ),
      },
      lastUpdated: new Date(),
    }));
    setIsDirty(true);
  }, []);

  // Refine data CRUD helpers
  const addRecommendedMeasure = useCallback(() => {
    setRefineData((prev) => ({
      ...prev,
      recommendedMeasures: [...prev.recommendedMeasures, createEmptyMeasure()],
    }));
    setIsDirty(true);
  }, []);

  const updateRecommendedMeasure = useCallback((id: string, data: Partial<Measure>) => {
    setRefineData((prev) => ({
      ...prev,
      recommendedMeasures: prev.recommendedMeasures.map((m) =>
        m.id === id ? { ...m, ...data } : m
      ),
    }));
    setIsDirty(true);
  }, []);

  const removeRecommendedMeasure = useCallback((id: string) => {
    setRefineData((prev) => ({
      ...prev,
      recommendedMeasures: prev.recommendedMeasures.filter((m) => m.id !== id),
    }));
    setIsDirty(true);
  }, []);

  const declineMeasure = useCallback((id: string, reason: string) => {
    setRefineData((prev) => {
      const measure = prev.recommendedMeasures.find((m) => m.id === id);
      if (!measure) return prev;
      return {
        ...prev,
        recommendedMeasures: prev.recommendedMeasures.filter((m) => m.id !== id),
        declinedMeasures: [
          ...prev.declinedMeasures,
          { ...measure, declineReason: reason },
        ],
      };
    });
    setIsDirty(true);
  }, []);

  const addDeclinedMeasure = useCallback(() => {
    setRefineData((prev) => ({
      ...prev,
      declinedMeasures: [
        ...prev.declinedMeasures,
        { ...createEmptyMeasure(), declineReason: "" },
      ],
    }));
    setIsDirty(true);
  }, []);

  const removeDeclinedMeasure = useCallback((id: string) => {
    setRefineData((prev) => ({
      ...prev,
      declinedMeasures: prev.declinedMeasures.filter((m) => m.id !== id),
    }));
    setIsDirty(true);
  }, []);

  const restoreMeasure = useCallback((id: string) => {
    setRefineData((prev) => {
      const measure = prev.declinedMeasures.find((m) => m.id === id);
      if (!measure) return prev;
      const { declineReason, ...restoredMeasure } = measure;
      return {
        ...prev,
        declinedMeasures: prev.declinedMeasures.filter((m) => m.id !== id),
        recommendedMeasures: [...prev.recommendedMeasures, restoredMeasure],
      };
    });
    setIsDirty(true);
  }, []);

  const addNote = useCallback((section: string, content: string) => {
    setRefineData((prev) => ({
      ...prev,
      notes: [
        ...prev.notes,
        {
          id: generateId(),
          section,
          content,
          createdAt: new Date(),
        },
      ],
    }));
    setIsDirty(true);
  }, []);

  const updateNote = useCallback((id: string, content: string) => {
    setRefineData((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, content } : n)),
    }));
    setIsDirty(true);
  }, []);

  const removeNote = useCallback((id: string) => {
    setRefineData((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
    setIsDirty(true);
  }, []);

  // Photo/Media helpers
  const addPhoto = useCallback((photo: AuditPhoto) => {
    setAuditData((prev) => ({
      ...prev,
      media: {
        photos: [...prev.media.photos, photo],
      },
      lastUpdated: new Date(),
    }));
    setIsDirty(true);
  }, []);

  const removePhoto = useCallback((photoId: string) => {
    setAuditData((prev) => {
      // Revoke blob URL to free memory
      const photo = prev.media.photos.find((p) => p.id === photoId);
      if (photo?.blobUrl) {
        URL.revokeObjectURL(photo.blobUrl);
      }
      return {
        ...prev,
        media: {
          photos: prev.media.photos.filter((p) => p.id !== photoId),
        },
        lastUpdated: new Date(),
      };
    });
    setIsDirty(true);
  }, []);

  const updatePhotoCaption = useCallback((photoId: string, caption: string) => {
    setAuditData((prev) => ({
      ...prev,
      media: {
        photos: prev.media.photos.map((p) =>
          p.id === photoId ? { ...p, caption } : p
        ),
      },
      lastUpdated: new Date(),
    }));
    setIsDirty(true);
  }, []);

  const getPhotosForModule = useCallback(
    (module: MediaModule, equipmentId?: string): AuditPhoto[] => {
      return auditData.media.photos.filter(
        (p) =>
          p.module === module &&
          (equipmentId === undefined || p.equipmentId === equipmentId)
      );
    },
    [auditData.media.photos]
  );

  const sectionCompletion = useMemo(
    () => getAllSectionCompletion(auditData),
    [auditData]
  );
  const overallCompletion = useMemo(
    () => getOverallCompletion(auditData),
    [auditData]
  );

  const value = useMemo(
    () => ({
      auditData,
      setAuditData,
      updateField,
      activeTab,
      setActiveTab,
      activeSection,
      setActiveSection,
      activeRefineSection,
      setActiveRefineSection,
      refineData,
      setRefineData,
      addRecommendedMeasure,
      updateRecommendedMeasure,
      removeRecommendedMeasure,
      declineMeasure,
      addDeclinedMeasure,
      removeDeclinedMeasure,
      restoreMeasure,
      addNote,
      updateNote,
      removeNote,
      focusedField,
      setFocusedField,
      sectionCompletion,
      overallCompletion,
      addHVACEquipment,
      removeHVACEquipment,
      addLightingZone,
      removeLightingZone,
      addUtilityEntry,
      removeUtilityEntry,
      updateUtilityEntry,
      addConcern,
      removeConcern,
      updateConcern,
      addPhoto,
      removePhoto,
      updatePhotoCaption,
      getPhotosForModule,
      engineResult,
      runEngine,
      toggleECMAccepted,
      acceptAllECMs,
      declineAllECMs,
      isDirty,
      setIsDirty,
      reportDraft,
      setReportDraft,
      updateReportDraft,
      activeReportSection,
      setActiveReportSection,
    }),
    [
      auditData,
      updateField,
      activeTab,
      activeSection,
      activeRefineSection,
      refineData,
      addRecommendedMeasure,
      updateRecommendedMeasure,
      removeRecommendedMeasure,
      declineMeasure,
      addDeclinedMeasure,
      removeDeclinedMeasure,
      restoreMeasure,
      addNote,
      updateNote,
      removeNote,
      focusedField,
      sectionCompletion,
      overallCompletion,
      addHVACEquipment,
      removeHVACEquipment,
      addLightingZone,
      removeLightingZone,
      addUtilityEntry,
      removeUtilityEntry,
      updateUtilityEntry,
      addConcern,
      removeConcern,
      updateConcern,
      addPhoto,
      removePhoto,
      updatePhotoCaption,
      getPhotosForModule,
      engineResult,
      runEngine,
      toggleECMAccepted,
      acceptAllECMs,
      declineAllECMs,
      isDirty,
      reportDraft,
      setReportDraft,
      updateReportDraft,
      activeReportSection,
      setActiveReportSection,
    ]
  );

  return <AuditContext.Provider value={value}>{children}</AuditContext.Provider>;
}

export function useAudit() {
  const context = useContext(AuditContext);
  if (context === undefined) {
    throw new Error("useAudit must be used within an AuditProvider");
  }
  return context;
}
