import { TECH_STACK } from '../data/profile';

export function TechStackSection() {
  return (
    <section id="yetenekler" className="section-block reveal" aria-labelledby="stack-title">
      <div className="container">
        <div className="section-header">
          <span className="section-kicker">03 / TEKNİK YIĞIN</span>
          <h2 id="stack-title" className="section-title">
            Kullandığım Teknolojiler
          </h2>
        </div>

        <div className="stack-grid">
          {TECH_STACK.map((category) => (
            <div key={category.id} className="stack-card">
              <h3 className="stack-card-title">{category.title}</h3>
              <div className="stack-chip-list">
                {category.items.map((item) => (
                  <span key={item} className="stack-chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
