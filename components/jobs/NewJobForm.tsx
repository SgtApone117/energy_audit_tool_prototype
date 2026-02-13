"use client";

import { useState } from "react";
import { X, Building2, User, Mail, Phone, MapPin, DollarSign, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface NewJobFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: JobFormData) => void;
}

export interface JobFormData {
  businessName: string;
  businessType: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  estimatedValue: string;
  notes: string;
}

const BUSINESS_TYPES = [
  "Restaurant/Food Service",
  "Retail",
  "Healthcare",
  "Professional Services",
  "Manufacturing",
  "Hospitality",
  "Automotive",
  "Financial Services",
  "Recreation/Fitness",
  "Other",
];

export function NewJobForm({ isOpen, onClose, onSubmit }: NewJobFormProps) {
  const [formData, setFormData] = useState<JobFormData>({
    businessName: "",
    businessType: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
    estimatedValue: "",
    notes: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof JobFormData, string>>>({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name as keyof JobFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof JobFormData, string>> = {};

    if (!formData.businessName.trim()) {
      newErrors.businessName = "Business name is required";
    }
    if (!formData.contactName.trim()) {
      newErrors.contactName = "Contact name is required";
    }
    if (!formData.contactEmail.trim()) {
      newErrors.contactEmail = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
      newErrors.contactEmail = "Invalid email format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
      // Reset form
      setFormData({
        businessName: "",
        businessType: "",
        contactName: "",
        contactEmail: "",
        contactPhone: "",
        address: "",
        estimatedValue: "",
        notes: "",
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 animate-in fade-in-0"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Content */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-job-title"
        className={cn(
          "fixed z-50 bg-background shadow-xl animate-in fade-in-0 slide-in-from-bottom-4",
          "w-full max-h-[95vh] overflow-hidden flex flex-col",
          // Mobile: full-screen from bottom
          "inset-x-0 bottom-0 top-auto rounded-t-xl",
          // Desktop: centered modal
          "sm:inset-auto sm:max-w-lg sm:rounded-xl sm:max-h-[90vh]"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 sm:px-6 border-b shrink-0">
          <h2
            id="new-job-title"
            className="text-lg font-semibold text-foreground"
          >
            Create New Job
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 hover:bg-accent transition-colors"
          >
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {/* Business Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Business Information
              </h3>

              <div>
                <label
                  htmlFor="businessName"
                  className="block text-sm font-medium mb-1.5"
                >
                  Business Name *
                </label>
                <Input
                  id="businessName"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleChange}
                  placeholder="e.g., ABC Restaurant"
                  className={cn(errors.businessName && "border-destructive")}
                />
                {errors.businessName && (
                  <p className="text-xs text-destructive mt-1">
                    {errors.businessName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="businessType"
                  className="block text-sm font-medium mb-1.5"
                >
                  Business Type
                </label>
                <select
                  id="businessType"
                  name="businessType"
                  value={formData.businessType}
                  onChange={handleChange}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  <option value="">Select type...</option>
                  {BUSINESS_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="block text-sm font-medium mb-1.5"
                >
                  <MapPin className="h-3.5 w-3.5 inline mr-1" />
                  Address
                </label>
                <Input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="123 Main St, City, State 12345"
                />
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <User className="h-4 w-4" />
                Contact Information
              </h3>

              <div>
                <label
                  htmlFor="contactName"
                  className="block text-sm font-medium mb-1.5"
                >
                  Contact Name *
                </label>
                <Input
                  id="contactName"
                  name="contactName"
                  value={formData.contactName}
                  onChange={handleChange}
                  placeholder="John Smith"
                  className={cn(errors.contactName && "border-destructive")}
                />
                {errors.contactName && (
                  <p className="text-xs text-destructive mt-1">
                    {errors.contactName}
                  </p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contactEmail"
                    className="block text-sm font-medium mb-1.5"
                  >
                    <Mail className="h-3.5 w-3.5 inline mr-1" />
                    Email *
                  </label>
                  <Input
                    id="contactEmail"
                    name="contactEmail"
                    type="email"
                    value={formData.contactEmail}
                    onChange={handleChange}
                    placeholder="john@example.com"
                    className={cn(errors.contactEmail && "border-destructive")}
                  />
                  {errors.contactEmail && (
                    <p className="text-xs text-destructive mt-1">
                      {errors.contactEmail}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contactPhone"
                    className="block text-sm font-medium mb-1.5"
                  >
                    <Phone className="h-3.5 w-3.5 inline mr-1" />
                    Phone
                  </label>
                  <Input
                    id="contactPhone"
                    name="contactPhone"
                    type="tel"
                    value={formData.contactPhone}
                    onChange={handleChange}
                    placeholder="(555) 123-4567"
                  />
                </div>
              </div>
            </div>

            {/* Job Details */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Job Details
              </h3>

              <div>
                <label
                  htmlFor="estimatedValue"
                  className="block text-sm font-medium mb-1.5"
                >
                  <DollarSign className="h-3.5 w-3.5 inline mr-1" />
                  Estimated Value
                </label>
                <Input
                  id="estimatedValue"
                  name="estimatedValue"
                  type="number"
                  value={formData.estimatedValue}
                  onChange={handleChange}
                  placeholder="15000"
                  min="0"
                  step="100"
                />
              </div>

              <div>
                <label
                  htmlFor="notes"
                  className="block text-sm font-medium mb-1.5"
                >
                  Notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Any additional information about this job..."
                  rows={3}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="border-t p-4 sm:p-6 shrink-0 bg-background">
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="sm:flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" className="sm:flex-1">
                Create Job
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
