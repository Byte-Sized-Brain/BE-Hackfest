'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, Shield } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
      {/* Grid Background */}
      <div className="absolute inset-0 opacity-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(0deg, transparent 24%, rgba(0, 217, 255, 0.1) 25%, rgba(0, 217, 255, 0.1) 26%, transparent 27%, transparent 74%, rgba(0, 217, 255, 0.1) 75%, rgba(0, 217, 255, 0.1) 76%, transparent 77%, transparent),
                              linear-gradient(90deg, transparent 24%, rgba(0, 217, 255, 0.1) 25%, rgba(0, 217, 255, 0.1) 26%, transparent 27%, transparent 74%, rgba(0, 217, 255, 0.1) 75%, rgba(0, 217, 255, 0.1) 76%, transparent 77%, transparent)`,
            backgroundSize: '50px 50px',
          }}
        />
      </div>

      {/* Glowing orbs */}
      <div className="absolute top-20 right-10 w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-20" />
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl opacity-20" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/5 mb-8">
          <Shield className="w-4 h-4 text-primary" />
          <span className="text-sm text-primary font-medium">Next-Gen Threat Detection</span>
        </div>

        {/* Main Heading */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
          <span className="bg-gradient-to-r from-white via-primary to-accent bg-clip-text text-transparent">
            AI Powered Threat Detection
          </span>
          <br />
          <span className="text-foreground/60">That Adapts & Learns</span>
        </h1>

        {/* Subheading */}
        <p className="text-lg sm:text-xl text-foreground/70 mb-8 max-w-2xl mx-auto leading-relaxed">
          Deploy a dual AI system that simulates attacks and detects anomalies in real-time. 
          Watch your security evolve with every threat encountered.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 text-lg group">
            Launch Dashboard
            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>
          <Button
            variant="outline"
            className="border-primary/50 text-foreground hover:bg-primary/10 px-8 py-6 text-lg"
          >
            Watch Demo
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-12 border-t border-border/20">
          <div className="py-4">
            <div className="text-2xl sm:text-3xl font-bold text-primary">99.8%</div>
            <p className="text-sm text-foreground/60">Detection Rate</p>
          </div>
          <div className="py-4">
            <div className="text-2xl sm:text-3xl font-bold text-accent">{'<5ms'}</div>
            <p className="text-sm text-foreground/60">Response Time</p>
          </div>
          <div className="py-4">
            <div className="text-2xl sm:text-3xl font-bold text-primary">500K+</div>
            <p className="text-sm text-foreground/60">Threats Blocked</p>
          </div>
          <div className="py-4">
            <div className="text-2xl sm:text-3xl font-bold text-accent">24/7</div>
            <p className="text-sm text-foreground/60">Adaptive Learning</p>
          </div>
        </div>
      </div>
    </section>
  );
}
