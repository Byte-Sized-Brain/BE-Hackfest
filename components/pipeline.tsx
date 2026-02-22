'use client';

import { ArrowRight } from 'lucide-react';

const steps = [
  {
    number: '01',
    title: 'Simulated Attack',
    description: 'Red Team generates realistic attack vectors and payloads',
    color: 'text-primary',
  },
  {
    number: '02',
    title: 'Feature Extraction',
    description: 'Network logs and email features are analyzed and normalized',
    color: 'text-blue-400',
  },
  {
    number: '03',
    title: 'Detection Model',
    description: 'ML classifiers identify anomalies and compute threat scores',
    color: 'text-purple-400',
  },
  {
    number: '04',
    title: 'Threat Scoring',
    description: 'Risk assessment and confidence calculation in real-time',
    color: 'text-accent',
  },
  {
    number: '05',
    title: 'Automated Response',
    description: 'System takes immediate action on detected threats',
    color: 'text-red-400',
  },
  {
    number: '06',
    title: 'Retraining Loop',
    description: 'Model improves continuously based on new threat data',
    color: 'text-green-400',
  },
];

export default function Pipeline() {
  return (
    <section id="pipeline" className="py-20 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              How It Works
            </span>
          </h2>
          <p className="text-lg text-foreground/60 max-w-2xl mx-auto">
            Our end-to-end pipeline demonstrates true threat intelligence
          </p>
        </div>

        {/* Pipeline Visualization */}
        <div className="relative">
          {/* Connecting line */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-primary/30 transform -translate-y-1/2" />

          {/* Steps Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                {/* Step Card */}
                <div className="bg-card/50 border border-border/50 rounded-lg p-6 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
                  {/* Step Number */}
                  <div className={`text-5xl font-bold ${step.color} opacity-20 mb-4`}>
                    {step.number}
                  </div>

                  {/* Circle indicator */}
                  <div className="absolute top-6 right-6 w-4 h-4 rounded-full border-2 border-primary bg-primary/20" />

                  {/* Title */}
                  <h3 className="text-xl font-semibold mb-2 text-foreground">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="text-foreground/60 text-sm">{step.description}</p>
                </div>

                {/* Arrow indicator (visible on md and below) */}
                {index < steps.length - 1 && (
                  <div className="lg:hidden flex justify-center my-4">
                    {index % 2 === 0 ? (
                      <ArrowRight className="w-6 h-6 text-primary/30 rotate-90" />
                    ) : null}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Info */}
        <div className="mt-16 p-8 bg-card/50 border border-primary/20 rounded-lg">
          <h3 className="text-2xl font-bold mb-4 text-foreground">
            The Result: <span className="text-primary">End-to-End Security Evolution</span>
          </h3>
          <p className="text-foreground/70 leading-relaxed">
            This complete pipeline demonstrates how Red Team simulations fuel Blue Team learning, 
            creating a self-improving security system that becomes more effective with each threat 
            encounter. The adaptive retraining loop ensures your defense evolves faster than the 
            attack landscape.
          </p>
        </div>
      </div>
    </section>
  );
}
