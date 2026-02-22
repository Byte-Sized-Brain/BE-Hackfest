'use client';

import { Card } from '@/components/ui/card';
import Link from 'next/link';
import {
  Zap,
  Brain,
  Shield,
  TrendingUp,
  AlertCircle,
  Lock,
} from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'Red Team Simulation',
    description:
      'Mutated payload generator and synthetic phishing samples for realistic threat modeling.',
    color: 'from-primary to-blue-500',
  },
  {
    icon: Shield,
    title: 'Blue Team Detection',
    description:
      'ML-powered anomaly detection with behavioral analysis and advanced risk scoring.',
    color: 'from-accent to-green-500',
  },
  {
    icon: Zap,
    title: 'Adaptive Retraining',
    description:
      'Self-improving system that evolves with each detected threat automatically.',
    color: 'from-primary to-purple-500',
  },
  {
    icon: TrendingUp,
    title: 'Real-Time Analytics',
    description:
      'Monitor threat probability, anomaly scores, and detection confidence in real-time.',
    color: 'from-accent to-orange-500',
  },
  {
    icon: AlertCircle,
    title: 'Governance Dashboard',
    description:
      'Complete visibility into detected threats, flagging reasons, and actions taken.',
    color: 'from-red-500 to-pink-500',
  },
  {
    icon: Lock,
    title: 'Explainability Engine',
    description:
      'Understand why threats were flagged with detailed feature importance analysis.',
    color: 'from-blue-500 to-primary',
  },
];

export default function Features() {
  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Powerful Features
            </span>
          </h2>
          <p className="text-lg text-foreground/60 max-w-2xl mx-auto">
            A complete end-to-end pipeline for threat detection and adaptive response
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const href = index === 0 ? '/red-team' : index === 1 ? '/blue-team' : '#';
            return (
              <Link key={index} href={href} className="group">
                <Card
                  className="relative bg-card/50 border-border/50 hover:border-primary/50 p-6 transition-all duration-300 hover:shadow-lg hover:shadow-primary/20 overflow-hidden h-full cursor-pointer"
                >
                  {/* Background gradient */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-r ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
                  />

                  <div className="relative z-10">
                    {/* Icon */}
                    <div
                      className={`w-12 h-12 rounded-lg bg-gradient-to-r ${feature.color} flex items-center justify-center mb-4 text-white group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-semibold mb-2 text-foreground group-hover:text-primary transition-colors">
                      {feature.title}
                    </h3>

                    {/* Description */}
                    <p className="text-foreground/60 text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </div>

                  {/* Border animation on hover */}
                  <div className="absolute inset-0 rounded-lg border border-primary/0 group-hover:border-primary/20 transition-all duration-300" />
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
