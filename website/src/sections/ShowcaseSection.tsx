import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { SHOWCASE_GALLERY, type ShowcaseItem } from '../data/gameData';
import { HudSectionHeader } from '../components/HudSectionHeader';

interface ShowcaseSectionProps {
  onSelectMedia: (item: ShowcaseItem) => void;
}

const FILTERS: { id: 'all' | ShowcaseItem['category']; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'combat', label: 'Combate Real' },
  { id: 'hud', label: 'Interface & HUD' },
  { id: 'art', label: 'Arte & Identidade' }
];

export function ShowcaseSection({ onSelectMedia }: ShowcaseSectionProps) {
  const [filter, setFilter] = useState<'all' | ShowcaseItem['category']>('all');

  const items =
    filter === 'all'
      ? SHOWCASE_GALLERY
      : SHOWCASE_GALLERY.filter((item) => item.category === filter);

  return (
    <section id="showcase" className="section">
      <div className="container">
        <HudSectionHeader
          kicker="SEC-05 // GAMEPLAY SHOWCASE"
          titlePrefix="Capturas Reais"
          titleAccent="Direto da Arena."
          lead="Todas as imagens abaixo são capturas reais do NULL//SHIFT em execução e artes oficiais produzidas para o projeto. Clique em qualquer card para ampliar."
        />

        <div className="gallery-filters" role="group" aria-label="Filtrar galeria">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`filter-btn ${filter === f.id ? 'active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="gallery-grid">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="gallery-item"
              onClick={() => onSelectMedia(item)}
              aria-label={`Ampliar ${item.title}`}
            >
              <div style={{ position: 'relative' }}>
                <img
                  src={item.src}
                  alt={item.title}
                  className="gallery-thumb"
                  loading="lazy"
                />
                <span
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    background: 'rgba(5, 7, 14, 0.82)',
                    border: '1px solid var(--border-tech)',
                    padding: 7,
                    color: 'var(--accent-cyan)',
                    display: 'inline-flex'
                  }}
                >
                  <Maximize2 size={14} />
                </span>
              </div>
              <div className="gallery-caption">
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem',
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: 'var(--accent-cyan)',
                    marginBottom: 4
                  }}
                >
                  {item.category}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem', marginBottom: 6 }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
