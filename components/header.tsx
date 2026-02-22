'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Menu, X } from 'lucide-react';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed w-full top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
              🛡️
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              ThreatGuard AI
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-foreground/70 hover:text-foreground transition">
              Home
            </Link>
            <Link href="/red-team" className="text-foreground/70 hover:text-foreground transition">
              Red Team
            </Link>
            <Link href="/blue-team" className="text-foreground/70 hover:text-foreground transition">
              Blue Team
            </Link>
            <Link href="/adaptive-loop" className="text-foreground/70 hover:text-foreground transition">
              Adaptive Loop
            </Link>
            <Link href="/governance" className="text-foreground/70 hover:text-foreground transition">
              Governance
            </Link>
            <Link href="/analytics" className="text-foreground/70 hover:text-foreground transition">
              Analytics
            </Link>
            <Link href="/settings" className="text-foreground/70 hover:text-foreground transition">
              Settings
            </Link>
          </nav>


          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <nav className="md:hidden pb-4 space-y-3">
            <Link href="/" className="block text-foreground/70 hover:text-foreground transition">
              Home
            </Link>
            <Link href="/red-team" className="block text-foreground/70 hover:text-foreground transition">
              Red Team
            </Link>
            <Link href="/blue-team" className="block text-foreground/70 hover:text-foreground transition">
              Blue Team
            </Link>
            <Link href="/adaptive-loop" className="block text-foreground/70 hover:text-foreground transition">
              Adaptive Loop
            </Link>
            <Link href="/governance" className="block text-foreground/70 hover:text-foreground transition">
              Governance
            </Link>
            <Link href="/analytics" className="block text-foreground/70 hover:text-foreground transition">
              Analytics
            </Link>
            <Link href="/settings" className="block text-foreground/70 hover:text-foreground transition">
              Settings
            </Link>
            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                className="flex-1 border-primary text-primary hover:bg-primary/10"
              >
                Sign In
              </Button>
              <Button className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90">
                Get Started
              </Button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
