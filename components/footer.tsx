'use client';

import Link from 'next/link';
import { Github, Twitter, Linkedin, Mail } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border/20 bg-card/20 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Main Footer Content */}
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
                ⚔️
              </div>
              <span className="font-bold text-lg">ThreatShield AI</span>
            </div>
            <p className="text-foreground/60 text-sm">
              Next-generation AI-powered threat detection and adaptive security.
            </p>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#features" className="text-foreground/60 hover:text-primary transition">
                  Features
                </Link>
              </li>
              <li>
                <Link href="#pipeline" className="text-foreground/60 hover:text-primary transition">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="#dashboard" className="text-foreground/60 hover:text-primary transition">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="#" className="text-foreground/60 hover:text-primary transition">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#" className="text-foreground/60 hover:text-primary transition">
                  About
                </Link>
              </li>
              <li>
                <Link href="#" className="text-foreground/60 hover:text-primary transition">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="#" className="text-foreground/60 hover:text-primary transition">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="#" className="text-foreground/60 hover:text-primary transition">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#" className="text-foreground/60 hover:text-primary transition">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="#" className="text-foreground/60 hover:text-primary transition">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="#" className="text-foreground/60 hover:text-primary transition">
                  Security
                </Link>
              </li>
              <li>
                <Link href="#" className="text-foreground/60 hover:text-primary transition">
                  Cookies
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border/20 pt-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Copyright */}
          <p className="text-foreground/60 text-sm">
            © {currentYear} ThreatShield AI. All rights reserved.
          </p>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            <Link
              href="#"
              className="w-10 h-10 rounded-lg bg-card border border-border hover:border-primary/50 hover:bg-primary/10 flex items-center justify-center transition-all"
              aria-label="GitHub"
            >
              <Github className="w-5 h-5 text-foreground/60 hover:text-primary" />
            </Link>
            <Link
              href="#"
              className="w-10 h-10 rounded-lg bg-card border border-border hover:border-primary/50 hover:bg-primary/10 flex items-center justify-center transition-all"
              aria-label="Twitter"
            >
              <Twitter className="w-5 h-5 text-foreground/60 hover:text-primary" />
            </Link>
            <Link
              href="#"
              className="w-10 h-10 rounded-lg bg-card border border-border hover:border-primary/50 hover:bg-primary/10 flex items-center justify-center transition-all"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-5 h-5 text-foreground/60 hover:text-primary" />
            </Link>
            <Link
              href="#"
              className="w-10 h-10 rounded-lg bg-card border border-border hover:border-primary/50 hover:bg-primary/10 flex items-center justify-center transition-all"
              aria-label="Email"
            >
              <Mail className="w-5 h-5 text-foreground/60 hover:text-primary" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
