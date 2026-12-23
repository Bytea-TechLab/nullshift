import { ARENAS } from '../data/gameData';
import { HudSectionHeader } from '../components/HudSectionHeader';

export function VisualUniverseSection() {
  return (
    <section id="universe" className="section tech-grid-bg">
      <div className="container">
        <HudSectionHeader
          kicker="SEC-06 // VISUAL UNIVERSE"
          titlePrefix="Quatro Arenas."
          titleAccent="Identidade Procedural."
          lead="Cenários sci-fi em camadas de paralaxe com iluminação reativa, sombreado metálico em 3 tons e contornos nítidos de 1px que preservam a leitura em alta velocidade."
        />

        <div className="arenas-grid">
          {ARENAS.map((arena) => (
            <article
              key={arena.id}
              className="tech-card arena-card"
              style={{
                background: `linear-gradient(145deg, ${arena.skyBottom}, ${arena.skyTop})`,
                borderColor: `${arena.accent}55`
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 14
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    letterSpacing: '0.16em',
                    color: arena.accent
                  }}
                >
                  {arena.code} // {arena.theme}
                </span>
                <div style={{ display: 'flex', gap: 6 }} aria-label={`Paleta de cores da arena ${arena.name}`}>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 2,
                      background: arena.accent,
                      boxShadow: `0 0 10px ${arena.accent}`
                    }}
                  />
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 2,
                      background: arena.secondaryAccent
                    }}
                  />
                </div>
              </div>

              <h3
                style={{
                  fontFamily: 'var(--font-logo)',
                  fontSize: '1.5rem',
                  fontWeight: 800,
                  marginBottom: 10
                }}
              >
                {arena.name}
              </h3>

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: 18 }}>
                {arena.description}
              </p>

              {/* Visual Horizon Bar */}
              <div
                style={{
                  height: 4,
                  width: '100%',
                  background: `linear-gradient(90deg, ${arena.accent}, ${arena.secondaryAccent}, transparent)`
                }}
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
