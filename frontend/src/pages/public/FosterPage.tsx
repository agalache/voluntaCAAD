import { FosterContactSection } from './acogidas/FosterContactSection'
import { FosterFaqSection } from './acogidas/FosterFaqSection'
import { FosterHeroSection } from './acogidas/FosterHeroSection'
import { FosterMeaningSection } from './acogidas/FosterMeaningSection'
import { FosterProcessSection } from './acogidas/FosterProcessSection'

export function FosterPage() {
  return (
    <>
      <FosterHeroSection />
      <FosterMeaningSection />
      <FosterProcessSection />
      <FosterFaqSection />
      <FosterContactSection />
    </>
  )
}
