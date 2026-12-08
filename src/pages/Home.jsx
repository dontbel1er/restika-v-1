import Hero from "../components/Hero";
import Reasons from "../components/Reasons";
import PopularProducts from "../components/PopularProducts";
import Brands from "../components/Brands";
import Faq from "../components/Faq";

export default function Home() {
  return (
    <>
      <Hero />
      {/* популярные товары - сразу после hero */}
      <PopularProducts />
      {/* правка №10-11: сильные стороны («Почему с нами удобно работать») */}
      <Reasons />
      <Brands />
      <Faq />
    </>
  );
}
