import { AdoptionsAdaptationSection } from './adopciones/AdoptionsAdaptationSection'
import { AdoptionsContactSection } from './adopciones/AdoptionsContactSection'
import { AdoptionsFaqSection } from './adopciones/AdoptionsFaqSection'
import { AdoptionsHeroSection } from './adopciones/AdoptionsHeroSection'
import { AdoptionsProcessSection } from './adopciones/AdoptionsProcessSection'
import { AdoptionsResponsibilitySection } from './adopciones/AdoptionsResponsibilitySection'

export function AdoptionsPage() {
  return (
    <>
      <AdoptionsHeroSection />
      <AdoptionsResponsibilitySection />
      <AdoptionsAdaptationSection />
      <AdoptionsProcessSection />
      <AdoptionsFaqSection />
      <AdoptionsContactSection />
    </>
  )
}
