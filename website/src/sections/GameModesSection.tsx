import { Check } from 'lucide-react';
import { GAME_MODES } from '../data/gameData';
import { HudSectionHeader } from '../components/HudSectionHeader';

export function GameModesSection() {
  return (
    <section id="modes" className="section tech-grid-bg">
      <div className="container">
        <HudSectionHeader
          kicker="SEC-04 // GAME MODES"
          titlePrefix="Cinco Modos"
          titleAccent="Prontos para Combate."
          lead="Da campanha Arcade com chefe de duas fases ao laboratório completo de treino e duelos locais 1v1 — todos os modos já implementados no jogo."
        />

        <div className="modes-grid">
          {GAME_MODES.map((mode) => (
            <article key={mode.id} className="tech-card mode-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    letterSpacing: '0.14em',
                    color: 'var(--accent-cyan)'
                  }}
                >
                  {mode.code}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem',
                    letterSpacing: '0.1em',
                    padding: '3px 8px',
                    background: 'rgba(255, 0, 85, 0.14)',
                    border: '1px solid rgba(255, 0, 85, 0.35)',
                    color: '#ff6d9c'
                  }}
                >
                  {mode.tag}
                </span>
              </div>

              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', textTransform: 'uppercase' }}>
                {mode.name}
              </h3>

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{mode.description}</p>

              <ul
                style={{
                  listStyle: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  marginTop: 'auto',
                  paddingTop: 14,
                  borderTop: '1px solid var(--border-subtle)'
                }}
              >
                {mode.highlights.map((item) => (
                  <li
                    key={item}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 8,
                      fontSize: '0.84rem',
                      color: 'var(--text-primary)'
                    }}
                  >
                    <Check size={15} color="#00e5ff" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
