import { SociosContactSection } from './socios/SociosContactSection'
import { SociosDonationsSection } from './socios/SociosDonationsSection'
import { SociosFaqSection } from './socios/SociosFaqSection'
import { SociosHeroSection } from './socios/SociosHeroSection'
import { SociosImpactSection } from './socios/SociosImpactSection'
import { SociosMaterialsSection } from './socios/SociosMaterialsSection'
import { SociosMembershipSection } from './socios/SociosMembershipSection'

export function MembershipPage() {
  return (
    <>
      <SociosHeroSection />
      <SociosImpactSection />
      <SociosMembershipSection />
      <SociosDonationsSection />
      <SociosMaterialsSection />
      <SociosFaqSection />
      <SociosContactSection />
    </>
  )
}
