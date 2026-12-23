import { useState } from 'react';
import { Github, Download, Menu, X } from 'lucide-react';
import { PROJECT_META } from '../data/gameData';

const NAV_ITEMS = [
  { href: '#overview', label: 'Overview' },
  { href: '#fighters', label: 'Lutadores' },
  { href: '#combat', label: 'Combate' },
  { href: '#modes', label: 'Modos' },
  { href: '#showcase', label: 'Showcase' },
  { href: '#download', label: 'Download' }
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#top" className="brand-logo" aria-label="NULL//SHIFT — Início">
          <span>NULL</span>
          <span className="slash">//</span>
          <span className="shift">SHIFT</span>
        </a>

        <nav aria-label="Navegação principal">
          <ul className="nav-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-actions">
          <a
            href={PROJECT_META.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline nav-pill"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Github size={14} />
            GitHub
          </a>
          <a
            href="#download"
            className="btn-primary nav-pill"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Download size={14} />
            v{PROJECT_META.version}
          </a>
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`} role="dialog" aria-label="Menu mobile">
        {NAV_ITEMS.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
            {item.label}
          </a>
        ))}
        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <a
            href={PROJECT_META.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
            style={{ flex: 1, padding: '12px 16px', fontSize: '0.82rem' }}
          >
            <Github size={16} /> GitHub
          </a>
          <a
            href="#download"
            onClick={() => setMenuOpen(false)}
            className="btn btn-primary"
            style={{ flex: 1, padding: '12px 16px', fontSize: '0.82rem' }}
          >
            <Download size={16} /> Download
          </a>
        </div>
      </div>
    </header>
  );
}
