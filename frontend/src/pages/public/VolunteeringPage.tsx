import { VolunteeringActivitiesSection } from './voluntariado/VolunteeringActivitiesSection'
import { VolunteeringContactSection } from './voluntariado/VolunteeringContactSection'
import { VolunteeringFaqSection } from './voluntariado/VolunteeringFaqSection'
import { VolunteeringGppSection } from './voluntariado/VolunteeringGppSection'
import { VolunteeringHeroSection } from './voluntariado/VolunteeringHeroSection'
import { VolunteeringOnboardingSection } from './voluntariado/VolunteeringOnboardingSection'
import { VolunteeringRequirementsSection } from './voluntariado/VolunteeringRequirementsSection'
import { VolunteeringScheduleSection } from './voluntariado/VolunteeringScheduleSection'
import { VolunteeringTrainingSection } from './voluntariado/VolunteeringTrainingSection'

export function VolunteeringPage() {
  return (
    <>
      <VolunteeringHeroSection />
      <VolunteeringActivitiesSection />
      <VolunteeringRequirementsSection />
      <VolunteeringOnboardingSection />
      <VolunteeringTrainingSection />
      <VolunteeringScheduleSection />
      <VolunteeringGppSection />
      <VolunteeringFaqSection />
      <VolunteeringContactSection />
    </>
  )
}
