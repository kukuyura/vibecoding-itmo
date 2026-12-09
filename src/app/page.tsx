import { ApplicationForm } from "@/components/ApplicationForm";

export default function HomePage() {
  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top">
          Ря<span>дом</span>
        </a>
        <p className="header-note">Учебный лендинг версии 1</p>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title">
              Сверим кружок с вашей дорогой после работы
            </h1>
            <p className="hero-lead">
              Укажите точку и бюджет — подберём варианты с ценой по данным
              организатора
            </p>
            <div className="cta-row">
              <a className="button" href="#application">
                Оставить заявку
              </a>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-visual-plane" />
            <div className="hero-visual-path" />
            <div className="hero-visual-dot" />
          </div>
        </section>

        <section
          className="section"
          id="application"
          aria-labelledby="form-title"
        >
          <div className="section-head">
            <h2 id="form-title">Заявка</h2>
            <p>
              Заполните поля ниже — команда вручную подберёт несколько
              вариантов и свяжется с вами.
            </p>
          </div>
          <ApplicationForm />
        </section>

        <section className="section" aria-labelledby="next-title">
          <div className="section-head">
            <h2 id="next-title">Что будет дальше</h2>
            <p>
              Сразу после отправки вы увидите подтверждение. Ответ с ценой и
              дорогой придёт позже — команда соберёт его вручную.
            </p>
          </div>
          <div className="next-steps">
            <p>Примем заявку и подтвердим получение на экране.</p>
            <p>
              Уточним у организаторов цену (включая известные доп. расходы, если
              они подтверждены) и расположение относительно вашей точки.
            </p>
            <p>
              Пришлём несколько вариантов указанным способом связи — без
              мгновенного каталога на сайте.
            </p>
          </div>
        </section>

        <aside className="limits-strip" aria-label="Ограничения продукта">
          Версия 1 не обещает полный каталог секций, оплату, проверку
          безопасности всех секций, гарантию мест, «успеете» или точный ETA как
          факт. Подбор — ручной.
        </aside>
      </main>

      <footer className="site-footer">
        <p>«Рядом» — учебный проект курса по вайбкодингу. Используйте только учебные контакты.</p>
      </footer>
    </div>
  );
}
