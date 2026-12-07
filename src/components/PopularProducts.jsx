import { Link } from "react-router-dom";
import ProductCard from "./ProductCard";
import { PRODUCTS } from "../data";

export default function PopularProducts() {
  return (
    <section className="section section--tight" id="products">
      <div className="container">
        <div className="section__head section__head--split">
          <div>
            <span className="eyebrow">Хиты продаж</span>
            <h2>Популярные товары</h2>
            <p>
              Товары, которые чаще всего заказывают рестораны и отели. Отгрузка
              со склада за 1 день.
            </p>
          </div>
          <Link to="/catalog" className="btn btn--ghost">
            Весь каталог
          </Link>
        </div>

        <div className="products">
          {PRODUCTS.slice(0, 8).map((p) => (
            <ProductCard key={p.id} product={p} linkState={{ from: "/" }} />
          ))}
        </div>
      </div>
    </section>
  );
}
