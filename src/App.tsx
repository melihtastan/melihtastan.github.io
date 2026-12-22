import { useEffect } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactFooter } from './components/ContactFooter';
import { HardwareLab3D } from './components/HardwareLab3D';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { TechStackSection } from './components/TechStackSection';

export function App() {
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    if (targets.length === 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      for (const el of targets) {
        el.classList.add('is-visible');
      }
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -32px 0px',
      },
    );

    for (const el of targets) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <a href="#projeler" className="skip-link">
        İçeriğe atla
      </a>
      <Navbar />
      <main id="top">
        <Hero />
        <ProjectsSection />
        <div
          id="vitrin"
          className="reveal"
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingBlock: '24px',
          }}
        >
          <div className="container">
            <HardwareLab3D />
          </div>
        </div>
        <TechStackSection />
        <AboutSection />
        <ContactFooter />
      </main>
    </>
  );
}

export default App;
