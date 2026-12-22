import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Info, X } from 'lucide-react';
import {
  FEATURED_PROJECTS,
  OTHER_PROJECTS,
  PROJECT_CATEGORIES,
  type FeaturedProject,
  type ProjectCategory,
  type ProjectStatus,
} from '../data/profile';

const STATUS_CLASS_MAP: Record<ProjectStatus, string> = {
  CANLI: 'status-badge--live',
  AKTİF: 'status-badge--active',
  TAMAMLANDI: 'status-badge--done',
  ASKIDA: 'status-badge--paused',
};

function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className={`status-badge ${STATUS_CLASS_MAP[status]}`}>
      <span className="status-badge-dot" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

export function ProjectsSection() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('Tümü');
  const [selectedProject, setSelectedProject] = useState<FeaturedProject | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<ProjectCategory, number> = {
      Tümü: FEATURED_PROJECTS.length + OTHER_PROJECTS.length,
      'Web & Uygulama': 0,
      'Masaüstü / Rust': 0,
      'Donanım & IoT': 0,
      Topluluk: 0,
    };

    for (const p of FEATURED_PROJECTS) {
      counts[p.category] += 1;
    }
    for (const p of OTHER_PROJECTS) {
      counts[p.category] += 1;
    }
    return counts;
  }, []);

  const filteredFeatured = useMemo(() => {
    if (activeCategory === 'Tümü') return FEATURED_PROJECTS;
    return FEATURED_PROJECTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const filteredOther = useMemo(() => {
    if (activeCategory === 'Tümü') return OTHER_PROJECTS;
    return OTHER_PROJECTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    if (!selectedProject) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      lastFocusedRef.current?.focus();
    };
  }, [selectedProject]);

  return (
    <section id="projeler" className="section-block reveal" aria-labelledby="projects-title">
      <div className="container">
        <div className="section-header">
          <span className="section-kicker">01 / PROJELER</span>
          <h2 id="projects-title" className="section-title">
            Öne Çıkan Projeler
          </h2>
          <p className="section-subtitle">
            Web portalları, sıfır framework’lü native masaüstü araçları, ekip içi üretim
            sistemleri ve gömülü donanım çalışmaları.
          </p>
        </div>

        <div className="filter-bar" role="tablist" aria-label="Proje kategorileri">
          {PROJECT_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`filter-chip${isActive ? ' is-active' : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                <span>{category}</span>
                <span className="filter-chip-count">{categoryCounts[category]}</span>
              </button>
            );
          })}
        </div>

        {filteredFeatured.length > 0 && (
          <div className="featured-grid">
            {filteredFeatured.map((project) => (
              <article key={project.id} className="project-card">
                <div className="project-card-top">
                  <div className="project-card-header">
                    <div>
                      <h3 className="project-card-title">{project.title}</h3>
                      <p className="project-card-subtitle">{project.subtitle}</p>
                    </div>
                    <StatusBadge status={project.status} />
                  </div>

                  <p className="project-card-summary">{project.summary}</p>

                  {project.meta && <span className="project-card-meta">{project.meta}</span>}
                </div>

                <div className="project-card-footer">
                  <div className="tech-tags" aria-label="Kullanılan teknolojiler">
                    {project.tech.slice(0, 5).map((item) => (
                      <span key={item} className="tech-tag">
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="project-card-actions">
                    <button
                      type="button"
                      className="detail-trigger-btn"
                      onClick={() => setSelectedProject(project)}
                    >
                      <Info size={14} strokeWidth={1.75} aria-hidden="true" />
                      <span>Detaylar</span>
                    </button>

                    <div className="project-links">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-ext-link"
                        >
                          <span>Canlı</span>
                          <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-ext-link"
                        >
                          <span>Kod</span>
                          <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {filteredOther.length > 0 && (
          <div className="secondary-projects-wrap">
            <h3 className="subsection-heading">Diğer Çalışmalar, Donanım &amp; Topluluk</h3>
            <div className="secondary-grid">
              {filteredOther.map((item) => (
                <article key={item.id} className="secondary-row">
                  <div className="secondary-row-head">
                    <h4 className="secondary-row-title">{item.title}</h4>
                    <StatusBadge status={item.status} />
                  </div>

                  <p className="secondary-row-desc">{item.description}</p>

                  <div className="secondary-row-foot">
                    <div className="tech-tags">
                      {item.tech.map((techItem) => (
                        <span key={techItem} className="tech-tag">
                          {techItem}
                        </span>
                      ))}
                    </div>

                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-ext-link"
                      >
                        <span>Site</span>
                        <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                      </a>
                    ) : item.modelId ? (
                      <a href="#vitrin" className="project-ext-link">
                        <span>3D Vitrin</span>
                        <ArrowDown size={14} strokeWidth={1.75} aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {filteredFeatured.length === 0 && filteredOther.length === 0 && (
          <div className="empty-state">Bu kategoride henüz listelenen bir proje bulunmuyor.</div>
        )}
      </div>

      {selectedProject && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedProject(null);
            }
          }}
        >
          <div
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <div className="modal-header">
              <div>
                <div style={{ marginBottom: '8px' }}>
                  <StatusBadge status={selectedProject.status} />
                </div>
                <h3 id="project-modal-title" className="project-card-title">
                  {selectedProject.title}
                </h3>
                <p className="project-card-subtitle">{selectedProject.subtitle}</p>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                className="modal-close-btn"
                aria-label="Detay penceresini kapat"
                onClick={() => setSelectedProject(null)}
              >
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <p className="project-card-summary">{selectedProject.summary}</p>

            <div>
              <h4 className="subsection-heading" style={{ marginBottom: '12px' }}>
                Öne Çıkan Teknik Detaylar
              </h4>
              <ul className="modal-highlights">
                {selectedProject.highlights.map((highlight) => (
                  <li key={highlight} className="modal-highlight-item">
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>

            <div className="tech-tags" aria-label="Kullanılan teknolojiler">
              {selectedProject.tech.map((techItem) => (
                <span key={techItem} className="tech-tag">
                  {techItem}
                </span>
              ))}
            </div>

            <div className="modal-footer">
              <div className="project-links">
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    <span>Canlı Demo</span>
                    <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                )}
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    <span>GitHub Kodu</span>
                    <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                )}
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedProject(null)}
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
