import { COMBAT_PILLARS } from '../data/gameData';
import { HudSectionHeader } from '../components/HudSectionHeader';

export function CombatSystemSection() {
  return (
    <section id="combat" className="section">
      <div className="container">
        <HudSectionHeader
          kicker="SEC-03 // COMBAT SYSTEM"
          titlePrefix="Profundidade Real."
          titleAccent="Cada Frame Importa."
          accentVariant="red"
          lead="Um sistema desenhado para recompensar leitura, espaçamento e criatividade — onde ficar apenas defendendo ou apertando botões nunca é a estratégia vencedora."
        />

        <div className="combat-grid">
          {COMBAT_PILLARS.map((pillar) => (
            <article
              key={pillar.code}
              className="tech-card combat-card"
              style={{ borderTop: `3px solid ${pillar.accent}` }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.74rem',
                  letterSpacing: '0.16em',
                  color: pillar.accent,
                  marginBottom: 8
                }}
              >
                {pillar.code}
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.45rem',
                  textTransform: 'uppercase',
                  marginBottom: 8
                }}
              >
                {pillar.title}
              </h3>
              <p style={{ color: 'var(--text-primary)', fontSize: '0.96rem' }}>{pillar.summary}</p>
              <ul>
                {pillar.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Tactical Keyboard Reference Strip */}
        <div
          className="tech-card"
          style={{
            marginTop: 28,
            padding: '22px 26px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                letterSpacing: '0.16em',
                color: 'var(--accent-cyan)'
              }}
            >
              INPUT MATRIX // CONTROLES REAIS (P1 TECLADO)
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
              Compatível com Teclado (1P e 2P local), Gamepad API padrão e Controles Touch dedicados.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontFamily: 'var(--font-mono)', fontSize: '0.76rem' }}>
            {[
              ['WASD', 'Mover'],
              ['J / K', 'Leve / Pesado'],
              ['L / O', 'Especial / Overdrive'],
              ['SHIFT', 'Bloqueio'],
              ['U / I', 'Parry / Esquiva'],
              ['J+K', 'Agarrão']
            ].map(([key, action]) => (
              <span
                key={key}
                style={{
                  padding: '6px 10px',
                  background: 'rgba(5, 7, 14, 0.8)',
                  border: '1px solid var(--border-tech)'
                }}
              >
                <strong style={{ color: 'var(--accent-cyan)' }}>{key}</strong>{' '}
                <span style={{ color: 'var(--text-secondary)' }}>{action}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
