import Hero from '../components/Hero'
import Reasons from '../components/Reasons'
import PopularProducts from '../components/PopularProducts'
import Promos from '../components/Promos'
import About from '../components/About'
import Brands from '../components/Brands'
import { News, Projects, Reviews } from '../components/Sections'
import Faq from '../components/Faq'
import Contacts from '../components/Contacts'

export default function Home() {
  return (
    <>
      <Hero />
      {/* правка №10–11: сильные стороны («Почему с нами удобно работать») — на первом скролле */}
      <Reasons />
      <PopularProducts />
      <Promos />
      <About />
      <Brands />
      <Projects />
      <Reviews />
      <Faq />
      <News />
      <Contacts />
    </>
  )
}
