"use client";

import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Zap, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "./button";
import { Badge } from "./badge";
import { cn } from "@/lib/utils";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Zap className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold tracking-tight hidden sm:inline-block">
              EnergyAudit
            </span>
          </div>
          <SignedOut>
            <Badge variant="secondary" className="hidden sm:inline-flex text-xs">
              Preview Mode
            </Badge>
          </SignedOut>
        </div>

        {/* Desktop Navigation */}
        {/* <div className="hidden md:flex items-center gap-4">
          <SignedOut>
            <SignInButton mode="modal">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button size="sm">
                Start Free Trial
              </Button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <UserButton
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: "h-9 w-9"
                }
              }}
            />
          </SignedIn>
        </div> */}

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center gap-2">
          <SignedIn>
            <UserButton
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: "h-8 w-8"
                }
              }}
            />
          </SignedIn>
          <SignedOut>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-md p-2 text-foreground hover:bg-accent"
            >
              <span className="sr-only">Open menu</span>
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </SignedOut>
        </div>
      </div>

      {/* Mobile Menu */}
      <SignedOut>
        <div
          className={cn(
            "md:hidden border-t",
            mobileMenuOpen ? "block" : "hidden"
          )}
        >
          <div className="space-y-2 px-4 py-4">
            <Badge variant="secondary" className="mb-3 text-xs">
              Preview Mode
            </Badge>
            <div className="flex flex-col gap-2">
              <SignInButton mode="modal">
                <Button variant="outline" className="w-full justify-center">
                  Sign In
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button className="w-full justify-center">
                  Start Free Trial
                </Button>
              </SignUpButton>
            </div>
          </div>
        </div>
      </SignedOut>
    </header>
  );
}
