import { Cpu, Layers, ShieldAlert, Volume2 } from 'lucide-react';
import { HudSectionHeader } from '../components/HudSectionHeader';

const OVERVIEW_PILLARS = [
  {
    icon: Cpu,
    title: 'Simulação Determinística 60Hz',
    text: 'Frame data, hitstop, hitboxes e cancelamentos rodam em tick fixo de 60Hz, garantindo precisão competitiva sem variação.'
  },
  {
    icon: Layers,
    title: 'Animação Esquelética 2D',
    text: 'Cada lutador possui articulação independente de cabeça, tronco, braços, pernas e armas em estética pixel art sci-fi.'
  },
  {
    icon: ShieldAlert,
    title: 'Leitura Real de Combate',
    text: 'Bloqueio em pé e agachado, rasteiras, overheads, agarrões com quebra, barra de guarda e parry de 6 ticks.'
  },
  {
    icon: Volume2,
    title: 'Áudio Procedural em Camadas',
    text: 'Impactos multicamada, parry inconfundível e trilha sonora adaptativa gerados via Web Audio API sem arquivos pesados.'
  }
];

export function OverviewSection() {
  return (
    <section id="overview" className="section">
      <div className="container">
        <HudSectionHeader
          kicker="SEC-01 // GAME OVERVIEW"
          titlePrefix="Combate Técnico."
          titleAccent="Arquitetura de Precisão."
          lead="NULL//SHIFT foi projetado para transmitir a sensação de um jogo de luta competitivo de console rodando com leveza extrema no desktop e no navegador."
        />

        <div className="overview-grid">
          <div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 18, fontSize: '1.02rem' }}>
              Em vez de depender de spritesheets engessados ou batalhas de apertar botões, o{' '}
              <strong style={{ color: 'var(--text-primary)' }}>NULL//SHIFT</strong> une um motor de
              animação esquelética procedural a um sistema de combate profundo — onde cada golpe tem
              antecipação, peso, recuo e contra-jogo claro.
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.02rem' }}>
              Desenvolvido pela <strong style={{ color: 'var(--accent-cyan)' }}>Bytea TechLab</strong>{' '}
              em TypeScript e HTML5 Canvas, todo o pacote web final pesa apenas{' '}
              <strong style={{ color: 'var(--text-primary)' }}>221 KB</strong>, com suporte nativo a
              teclado (1P e 2P local), Gamepad API e controles touch dedicados para mobile.
            </p>

            <div className="overview-features">
              {OVERVIEW_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.title} className="mini-spec">
                    <div style={{ color: 'var(--accent-cyan)', marginBottom: 10 }}>
                      <Icon size={20} />
                    </div>
                    <h3>{pillar.title}</h3>
                    <p>{pillar.text}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="tech-card" style={{ padding: 20 }}>
            <div className="preview-topbar">
              <span>COMBAT DIAGNOSTIC // REAL GAMEPLAY</span>
              <span style={{ color: 'var(--accent-cyan)' }}>1280×800</span>
            </div>
            <img
              src="./media/screenshot-combat-desktop.png"
              alt="Combate real no NULL//SHIFT mostrando dois lutadores em duelo e painel de controles"
              style={{ width: '100%', border: '1px solid var(--border-subtle)' }}
              loading="lazy"
            />
            <div className="preview-footer">
              <span>PAINEL DE CONTROLES INTEGRADO NO PC</span>
              <span>TOUCH OVERLAY NO MOBILE</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
