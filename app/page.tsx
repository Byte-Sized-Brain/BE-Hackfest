import Header from '@/components/header';
import Hero from '@/components/hero';
import Features from '@/components/features';
import Pipeline from '@/components/pipeline';
import Dashboard from '@/components/dashboard';
import CTA from '@/components/cta';
import Footer from '@/components/footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground dark">
      <Header />
      <Hero />
      <Features />
      <Pipeline />
      <Dashboard />
      <CTA />
      <Footer />
    </div>
  );
}
