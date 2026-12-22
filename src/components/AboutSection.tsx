import { useState } from 'react';
import { ChevronDown, Terminal } from 'lucide-react';
import { ABOUT, EDUCATION } from '../data/profile';

export function AboutSection() {
  const [usesOpen, setUsesOpen] = useState(false);

  return (
    <section id="hakkimda" className="section-block reveal" aria-labelledby="about-title">
      <div className="container">
        <div className="section-header">
          <span className="section-kicker">04 / HAKKIMDA</span>
          <h2 id="about-title" className="section-title">
            Eğitim &amp; Hakkımda
          </h2>
        </div>

        <div className="about-grid">
          <div className="edu-card">
            <h3 className="edu-card-heading">Eğitim</h3>
            <div className="edu-timeline">
              {EDUCATION.map((edu) => (
                <div
                  key={edu.id}
                  className={`edu-item${edu.isCurrent ? ' is-current' : ''}`}
                >
                  <span className="edu-dot" aria-hidden="true" />
                  <h4 className="edu-institution">{edu.institution}</h4>
                  {edu.faculty && <span className="edu-faculty">{edu.faculty}</span>}
                  <span className="edu-degree">{edu.degree}</span>
                  <div className="edu-meta">
                    <span>{edu.period}</span>
                    <span aria-hidden="true">·</span>
                    <span>{edu.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="about-content">
            {ABOUT.paragraphs.map((paragraph, idx) => (
              <p key={idx} className="about-paragraph">
                {paragraph}
              </p>
            ))}

            <div className="interest-list" aria-label="İlgi alanları">
              {ABOUT.interests.map((interest) => (
                <span key={interest} className="interest-tag">
                  {interest}
                </span>
              ))}
            </div>

            <div className="uses-box">
              <button
                type="button"
                className="uses-toggle"
                aria-expanded={usesOpen}
                aria-controls="uses-panel"
                onClick={() => setUsesOpen((prev) => !prev)}
              >
                <span className="uses-toggle-title">
                  <Terminal size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Çalışma Ortamım</span>
                  <span className="uses-toggle-badge">(/uses)</span>
                </span>
                <ChevronDown
                  size={18}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  style={{
                    transform: usesOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 160ms var(--ease-out)',
                    color: 'var(--ink-muted)',
                  }}
                />
              </button>

              {usesOpen && (
                <div id="uses-panel" className="uses-panel">
                  <dl className="uses-list">
                    {ABOUT.hardwareUses.map((item) => (
                      <div key={item.label} className="uses-row">
                        <dt className="uses-label">{item.label}</dt>
                        <dd className="uses-value">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
