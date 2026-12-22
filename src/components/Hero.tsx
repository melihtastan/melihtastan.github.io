import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { HeroScene3D } from './HeroScene3D';

export function Hero() {
  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div>
          <div className="hero-eyebrow">
            <span className="hero-eyebrow-dot" aria-hidden="true" />
            <span>{PROFILE.roleBadge}</span>
          </div>

          <h1 id="hero-title" className="hero-title">
            {PROFILE.headline}
          </h1>

          <p className="hero-bio">{PROFILE.bio}</p>

          <div className="hero-actions">
            <a href="#projeler" className="btn btn-primary">
              <span>Projeleri Gör</span>
              <ArrowDown size={16} strokeWidth={1.75} aria-hidden="true" />
            </a>
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <span>GitHub Profili</span>
              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>

          <dl
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px 28px',
              margin: '28px 0 0',
              paddingTop: '20px',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <dt className="status-label">Eğitim</dt>
              <dd
                style={{
                  margin: 0,
                  fontSize: '0.875rem',
                  color: 'var(--ink-body)',
                }}
              >
                MCBÜ Mekatronik · ESTÜ Robotik &amp; YZ
              </dd>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <dt className="status-label">Aktif Odak</dt>
              <dd
                style={{
                  margin: 0,
                  fontSize: '0.875rem',
                  color: 'var(--ink-body)',
                }}
              >
                Caretta-Bot · 2. Beyin · GhostSpidey
              </dd>
            </div>
          </dl>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <HeroScene3D />

          <div
            className="status-card"
            style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px 14px',
            }}
          >
            <span className="status-card-title" style={{ gap: '8px' }}>
              <span className="hero-eyebrow-dot" aria-hidden="true" />
              <span>Şu An</span>
            </span>
            <span
              className="mono"
              style={{
                fontSize: '0.75rem',
                color: 'var(--ink-body)',
              }}
            >
              Açık kaynak · Self-hosted · Koyu tema
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
