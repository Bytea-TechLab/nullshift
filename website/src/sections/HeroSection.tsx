import { ChevronDown, Compass, Download, Github } from 'lucide-react';
import { PROJECT_META } from '../data/gameData';

export function HeroSection() {
  return (
    <section id="top" className="hero tech-grid-bg" aria-label="Apresentação NULL//SHIFT">
      <img
        src="./media/concept-art-roster.jpg"
        alt=""
        aria-hidden="true"
        className="hero-bg-img"
      />
      <div className="hero-bg-art" aria-hidden="true" />

      <div className="container hero-grid">
        <div>
          <div className="hero-status">
            <span className="status-dot" />
            <span>BUILD v{PROJECT_META.version} // {PROJECT_META.tickRate}</span>
          </div>

          <h1 className="hero-title">
            NULL<span className="slash">//</span>SHIFT
          </h1>

          <p className="hero-subtitle">Precisão. Velocidade. Combate Técnico 1v1.</p>

          <p className="hero-desc">
            Um jogo de luta sci-fi 1v1 construído com simulação determinística a 60Hz, animação
            esquelética 2D procedural, triângulo de defesa competitivo e áudio multicamada em tempo
            real via Web Audio API.
          </p>

          <div className="hero-cta-row">
            <a href={PROJECT_META.downloadWinSetupUrl} className="btn btn-primary">
              <Download size={18} />
              Baixar Windows (.exe)
            </a>
            <a href="#download" className="btn btn-outline">
              <Compass size={18} />
              Todos os Downloads
            </a>
            <a
              href={PROJECT_META.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              <Github size={18} />
              View Source
            </a>
          </div>

          <div className="hero-telemetry">
            <div>
              <div className="telemetry-value">60 Hz</div>
              <div className="telemetry-label">Simulação Fixa</div>
            </div>
            <div>
              <div className="telemetry-value">4 + BOSS</div>
              <div className="telemetry-label">Lutadores Únicos</div>
            </div>
            <div>
              <div className="telemetry-value">106</div>
              <div className="telemetry-label">Testes Vitest</div>
            </div>
          </div>
        </div>

        <div className="hero-preview-frame">
          <div className="preview-topbar">
            <span>LIVE CAPTURE // NEON-09 ARENA</span>
            <div className="preview-dots" aria-hidden="true">
              <span style={{ background: '#00e5ff' }} />
              <span style={{ background: '#ffaa00' }} />
              <span style={{ background: '#ff0055' }} />
            </div>
          </div>
          <img
            src="./media/screenshot-hud-v4.png"
            alt="Captura real de combate do NULL//SHIFT v4.0 mostrando HUD, lutadores articulados e arena"
            className="hero-preview-img"
          />
          <div className="preview-footer">
            <span>ENGINE: TS + HTML5 CANVAS 2D</span>
            <span style={{ color: 'var(--accent-cyan)' }}>OPEN SOURCE // MIT</span>
          </div>
        </div>
      </div>

      <a href="#overview" className="scroll-cue" aria-label="Rolar para visão geral">
        <span>INITIALIZE PROTOCOL</span>
        <ChevronDown size={16} />
      </a>
    </section>
  );
}
