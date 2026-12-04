import { useMemo } from 'react'
import { LandingNav } from '../components/landing/LandingNav'
import { HeroSection } from '../components/landing/HeroSection'
import { CareerExploreSection } from '../components/landing/CareerExploreSection'
import { JdDemoSection } from '../components/landing/JdDemoSection'
import { RoadmapSection } from '../components/landing/RoadmapSection'
import { ScenesSection } from '../components/landing/ScenesSection'
import { FinalCtaSection } from '../components/landing/FinalCtaSection'
import { LandingFooter } from '../components/landing/LandingFooter'
import { loadReports } from '../lib/storage'

export function LandingPage() {
  const latestReport = useMemo(() => loadReports()[0], [])

  return (
    <div className="min-h-screen bg-landing-warm text-landing-ink">
      <LandingNav />
      <main>
        <HeroSection />
        <CareerExploreSection />
        <JdDemoSection />
        <RoadmapSection report={latestReport} />
        <ScenesSection />
        <FinalCtaSection />
      </main>
      <LandingFooter />
    </div>
  )
}
