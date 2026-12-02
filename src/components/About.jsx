import { Link } from 'react-router-dom'

/** Правка №9: блок «О нас» дополнен фактами и списком. */
export default function About() {
  return (
    <section className="section" id="about">
      <div className="container">
        <div className="about">
          <div className="about__img">
            <img src="/img/about.png" alt="Команда Restika" />
          </div>

          <div>
            <span className="eyebrow">О компании</span>
            <h2 className="about__title">О нас</h2>
            <p className="about__lead">Restika — это история страсти к красоте и качеству.</p>
            <p className="about__text">
              Наша команда тщательно подбирает посуду и оборудование, чтобы каждый клиент получил
              не просто товар, а вдохновение. Для нас это не просто красивый и удобный атрибут,
              а ещё и инструмент, который помогает работать во благо вашего бизнеса.
            </p>

            <ul className="about__list">
              <li>Официальные дистрибьюторы 40+ брендов посуды и оборудования</li>
              <li>Собственный склад в Новосибирске — 12 000 позиций в наличии</li>
              <li>Собственный шоурум: более 1500 единиц посуды можно посмотреть вживую</li>
              <li>Один менеджер ведёт заказ от прайса до открытия заведения</li>
            </ul>

            <div className="about__facts">
              <div className="about__fact"><b>15 лет</b><span>на рынке HoReCa</span></div>
              <div className="about__fact"><b>1 500+</b><span>заведений-клиентов</span></div>
              <div className="about__fact"><b>1 день</b><span>на отгрузку со склада</span></div>
            </div>

            <div style={{ marginTop: 28, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/catalog" className="btn">Смотреть каталог</Link>
              <a href="#contact" className="btn btn--ghost">Задать вопрос</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
