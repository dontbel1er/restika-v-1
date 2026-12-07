import Hero from "../components/Hero";
import Reasons from "../components/Reasons";
import PopularProducts from "../components/PopularProducts";
import Brands from "../components/Brands";
import Faq from "../components/Faq";

export default function Home() {
  return (
    <>
      <Hero />
      {/* правка №10-11: сильные стороны («Почему с нами удобно работать») - на первом скролле */}
      <Reasons />
      <PopularProducts />
      <Brands />
      <Faq />
    </>
  );
}
