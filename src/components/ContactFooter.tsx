import { ArrowUpRight, BookOpen } from 'lucide-react';
import { PROFILE } from '../data/profile';

function GitHubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedInIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function InstagramIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function ContactFooter() {
  const contactLinks = [
    {
      label: 'GitHub',
      href: PROFILE.links.github,
      icon: <GitHubIcon size={16} />,
    },
    {
      label: 'LinkedIn',
      href: PROFILE.links.linkedin,
      icon: <LinkedInIcon size={16} />,
    },
    {
      label: 'Instagram',
      href: PROFILE.links.instagram,
      icon: <InstagramIcon size={16} />,
    },
    {
      label: 'Kozmik Çizgi Roman',
      href: PROFILE.links.kozmik,
      icon: <BookOpen size={16} strokeWidth={1.75} aria-hidden="true" />,
    },
  ] as const;

  return (
    <>
      <section id="iletisim" className="section-block reveal" aria-labelledby="contact-title">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">05 / İLETİŞİM</span>
            <h2 id="contact-title" className="section-title">
              İletişime Geç
            </h2>
          </div>

          <div className="contact-card">
            <div className="contact-copy">
              <p>
                Bir proje, açık kaynak iş birliği ya da teknik bir sohbet için bana buradan
                ulaşabilirsin.
              </p>
            </div>

            <div className="contact-links">
              {contactLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-link-btn"
                >
                  {item.icon}
                  <span>{item.label}</span>
                  <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>© 2026 {PROFILE.name}</span>
          <span>Açık kaynak · GitHub Pages</span>
        </div>
      </footer>
    </>
  );
}
