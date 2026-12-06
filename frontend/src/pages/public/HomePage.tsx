import { HomeCaadSection } from './home/HomeCaadSection'
import { HomeContactSection } from './home/HomeContactSection'
import { HomeHelpGridSection } from './home/HomeHelpGridSection'
import { HomeHeroSection } from './home/HomeHeroSection'

export function HomePage() {
  return (
    <>
      <HomeHeroSection />
      <HomeHelpGridSection />
      <HomeCaadSection />
      <HomeContactSection />
    </>
  )
}
