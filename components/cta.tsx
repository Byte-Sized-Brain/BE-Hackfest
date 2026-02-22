'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, Zap } from 'lucide-react';

export default function CTA() {
  return (
    <section id="contact" className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/5 mb-8">
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">Limited Time Offer</span>
          </div>

          {/* Heading */}
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              Start Detecting Threats Now
            </span>
          </h2>

          {/* Description */}
          <p className="text-lg sm:text-xl text-foreground/60 mb-10 max-w-2xl mx-auto">
            Deploy your own Red Team/Blue Team AI system today. Get real-time threat detection 
            with continuous learning and evolution.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 text-lg group">
              Get Started Free
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              variant="outline"
              className="border-primary/50 text-foreground hover:bg-primary/10 px-8 py-6 text-lg"
            >
              Schedule Demo
            </Button>
          </div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-12 border-t border-border/20">
            <div>
              <p className="text-sm font-semibold text-primary mb-1">500+</p>
              <p className="text-xs text-foreground/60">Enterprise Clients</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-accent mb-1">99.9%</p>
              <p className="text-xs text-foreground/60">Uptime SLA</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-primary mb-1">24/7</p>
              <p className="text-xs text-foreground/60">Expert Support</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-accent mb-1">ISO 27001</p>
              <p className="text-xs text-foreground/60">Certified</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
