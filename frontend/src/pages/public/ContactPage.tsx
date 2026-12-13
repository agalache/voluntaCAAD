import { ContactChannelsSection } from './contacto/ContactChannelsSection'
import { ContactHeaderSection } from './contacto/ContactHeaderSection'
import { ContactLocationSection } from './contacto/ContactLocationSection'
import { ContactSocialSection } from './contacto/ContactSocialSection'

export function ContactPage() {
  return (
    <>
      <ContactHeaderSection />
      <ContactChannelsSection />
      <ContactSocialSection />
      <ContactLocationSection />
    </>
  )
}
