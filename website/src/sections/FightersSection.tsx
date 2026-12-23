import { useState } from 'react';
import { Flame, Shield, Sparkles, Zap } from 'lucide-react';
import { FIGHTERS, type FighterProfile } from '../data/gameData';
import { HudSectionHeader } from '../components/HudSectionHeader';

function SegmentedMeter({
  label,
  value,
  accent
}: {
  label: string;
  value: number;
  accent: string;
}) {
  const activeCount = Math.round((value / 100) * 20);
  return (
    <div className="stat-row">
      <span style={{ color: 'var(--text-secondary)', letterSpacing: '0.08em' }}>{label}</span>
      <div className="stat-segments" aria-label={`${label}: ${value} de 100`}>
        {Array.from({ length: 20 }).map((_, idx) => (
          <span
            key={idx}
            className="stat-seg"
            style={
              idx < activeCount
                ? { background: accent, boxShadow: `0 0 8px ${accent}66` }
                : undefined
            }
          />
        ))}
      </div>
      <span style={{ textAlign: 'right', color: accent, fontWeight: 700 }}>{value}</span>
    </div>
  );
}

export function FightersSection() {
  const [selectedId, setSelectedId] = useState<FighterProfile['id']>('vanta');
  const fighter = FIGHTERS.find((f) => f.id === selectedId) ?? FIGHTERS[0];

  return (
    <section id="fighters" className="section tech-grid-bg">
      <div className="container">
        <HudSectionHeader
          kicker="SEC-02 // THE FIGHTERS"
          titlePrefix="Escolha Sua"
          titleAccent="Unidade de Combate."
          lead="Quatro lutadores jogáveis com arquétipos, frame data, passivas e Overdrives próprios — além do chefe final NULL//OMEGA no Modo Arcade."
        />

        <div className="fighter-tabs" role="tablist" aria-label="Seleção de lutadores">
          {FIGHTERS.map((f) => {
            const isActive = f.id === fighter.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`fighter-tab ${isActive ? 'active' : ''}`}
                style={{
                  borderColor: isActive ? f.accent : undefined,
                  boxShadow: isActive ? `inset 0 0 0 1px ${f.accent}66, 0 0 24px ${f.accent}22` : undefined
                }}
                onClick={() => setSelectedId(f.id)}
              >
                <span className="fighter-tab-code">{f.code}</span>
                <span className="fighter-tab-name" style={{ color: isActive ? f.accent : 'var(--text-primary)' }}>
                  {f.name}
                </span>
                <span className="fighter-tab-role">{f.title}</span>
              </button>
            );
          })}
        </div>

        <div
          className="tech-card fighter-dossier"
          role="tabpanel"
          aria-label={`Dossiê de ${fighter.name}`}
          style={{
            borderColor: `${fighter.accent}66`,
            boxShadow: `0 20px 60px rgba(0,0,0,0.55), 0 0 40px ${fighter.accent}16`
          }}
        >
          {/* Left: Concept Visual & Vitals */}
          <div className="fighter-visual-box" style={{ borderColor: `${fighter.accent}55` }}>
            <img
              src={fighter.conceptImageSrc ?? './media/concept-art-roster.jpg'}
              alt={`Concept art oficial de ${fighter.name} — ${fighter.title}`}
              className="fighter-visual-img"
              style={{
                objectPosition: fighter.conceptCropPosition,
                transform: fighter.conceptImageSrc ? 'scale(1.0)' : 'scale(1.22)'
              }}
              loading="lazy"
            />
            <div className="fighter-visual-overlay">
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  letterSpacing: '0.14em',
                  color: fighter.accent,
                  marginBottom: 4
                }}
              >
                {fighter.code} // {fighter.archetype}
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-logo)',
                  fontSize: '2.1rem',
                  fontWeight: 900,
                  lineHeight: 1.05
                }}
              >
                {fighter.name}
              </h3>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 14 }}>
                {fighter.title}
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: 16,
                  flexWrap: 'wrap',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.76rem',
                  color: 'var(--text-primary)'
                }}
              >
                <span>HP: <strong style={{ color: fighter.accent }}>{fighter.maxHealth}</strong></span>
                <span>VEL: <strong style={{ color: fighter.accent }}>{fighter.walkSpeed.toFixed(1)}</strong></span>
                <span>PESO: <strong style={{ color: fighter.accent }}>{fighter.weight.toFixed(2)}x</strong></span>
              </div>
            </div>
          </div>

          {/* Right: Telemetry, Passive, Moveset & Overdrive */}
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem' }}>{fighter.description}</p>

            {/* Passive Box */}
            <div
              style={{
                marginTop: 18,
                padding: '14px 16px',
                background: `${fighter.accent}12`,
                border: `1px solid ${fighter.accent}44`,
                borderLeft: `4px solid ${fighter.accent}`
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.76rem',
                  letterSpacing: '0.12em',
                  color: fighter.accent,
                  fontWeight: 700,
                  marginBottom: 4
                }}
              >
                <Sparkles size={14} />
                PASSIVA // {fighter.passiveName}
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>{fighter.passiveDesc}</p>
            </div>

            {/* Segmented Stats */}
            <div className="stat-list">
              <SegmentedMeter label="PODER" value={fighter.stats.power} accent={fighter.accent} />
              <SegmentedMeter label="VELOCIDADE" value={fighter.stats.speed} accent={fighter.accent} />
              <SegmentedMeter label="ALCANCE" value={fighter.stats.range} accent={fighter.accent} />
              <SegmentedMeter label="DEFESA" value={fighter.stats.defense} accent={fighter.accent} />
            </div>

            {/* Signature Moves */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontFamily: 'var(--font-mono)',
                fontSize: '0.76rem',
                letterSpacing: '0.14em',
                color: 'var(--text-muted)',
                textTransform: 'uppercase'
              }}
            >
              <Zap size={14} color={fighter.accent} />
              Golpes Característicos (Frame Data Real)
            </div>
            <div className="moves-grid">
              {fighter.signatureMoves.map((move) => (
                <div key={move.name} className="move-card">
                  <div className="move-header">
                    <span className="move-badge" style={{ color: fighter.accent }}>
                      {move.label}
                    </span>
                    <span className="move-dmg">
                      {move.startup} • {move.damage} DMG
                    </span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.96rem' }}>
                    {move.name}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {move.note}
                  </div>
                </div>
              ))}
            </div>

            {/* Overdrive Banner */}
            <div
              style={{
                marginTop: 16,
                padding: '14px 16px',
                background: 'rgba(255, 0, 85, 0.08)',
                border: '1px solid rgba(255, 0, 85, 0.32)'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  marginBottom: 4
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    color: 'var(--accent-red)',
                    letterSpacing: '0.1em'
                  }}
                >
                  <Flame size={15} />
                  OVERDRIVE // {fighter.overdrive.name}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                    color: 'var(--text-primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4
                  }}
                >
                  <Shield size={13} /> {fighter.overdrive.damage} DMG (100 EN)
                </span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {fighter.overdrive.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
