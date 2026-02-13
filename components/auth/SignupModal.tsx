"use client";

import { SignUp } from "@clerk/nextjs";
import { X, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface SignupModalProps {
  isOpen: boolean;
  onClose: () => void;
  contextMessage?: string;
}

export function SignupModal({
  isOpen,
  onClose,
  contextMessage = "Create your account to start tracking jobs",
}: SignupModalProps) {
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
        aria-labelledby="signup-modal-title"
        className={cn(
          "fixed z-50 bg-background shadow-xl animate-in fade-in-0 zoom-in-95",
          "w-full max-h-[95vh] overflow-y-auto",
          // Mobile: full-screen from bottom
          "inset-x-0 bottom-0 top-auto rounded-t-xl",
          // Desktop: centered modal
          "sm:inset-auto sm:max-w-md sm:rounded-xl"
        )}
      >
        {/* Header */}
        <div className="sticky top-0 bg-background border-b px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Zap className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">EnergyAudit</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 hover:bg-accent transition-colors"
            >
              <X className="h-5 w-5" />
              <span className="sr-only">Close</span>
            </button>
          </div>
        </div>

        {/* Context Message */}
        <div className="px-4 pt-4 sm:px-6">
          <h2
            id="signup-modal-title"
            className="text-lg font-semibold text-foreground text-center"
          >
            {contextMessage}
          </h2>
          <p className="text-sm text-muted-foreground text-center mt-1 mb-4">
            Start your free trial today. No credit card required.
          </p>
        </div>

        {/* Clerk SignUp Component */}
        <div className="flex justify-center px-4 pb-6 sm:px-6">
          <SignUp
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "shadow-none border-0 p-0",
                headerTitle: "hidden",
                headerSubtitle: "hidden",
                socialButtonsBlockButton:
                  "border border-input bg-background hover:bg-accent",
                formButtonPrimary:
                  "bg-primary text-primary-foreground hover:bg-primary/90",
                footerActionLink: "text-primary hover:text-primary/80",
                formFieldInput:
                  "border-input focus:ring-2 focus:ring-ring focus:ring-offset-2",
              },
            }}
            routing="hash"
            afterSignUpUrl="/"
            signInUrl="/sign-in"
          />
        </div>

        {/* Value Props */}
        <div className="border-t px-4 py-4 sm:px-6 bg-muted/30">
          <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Free 14-day trial
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              No credit card
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Cancel anytime
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Secure & private
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
