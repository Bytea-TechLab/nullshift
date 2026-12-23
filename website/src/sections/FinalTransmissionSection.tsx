import { Download, ExternalLink, Github } from 'lucide-react';
import { PROJECT_META } from '../data/gameData';

export function FinalTransmissionSection() {
  return (
    <section className="section final-transmission" aria-label="Chamada final">
      <div className="container">
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.76rem',
            letterSpacing: '0.24em',
            color: 'var(--accent-red)',
            marginBottom: 14
          }}
        >
          FINAL TRANSMISSION // PROTOCOL READY
        </div>

        <h2
          style={{
            fontFamily: 'var(--font-logo)',
            fontSize: 'clamp(2.2rem, 5vw, 4rem)',
            fontWeight: 900,
            letterSpacing: '0.06em',
            marginBottom: 16
          }}
        >
          NULL<span style={{ color: 'var(--accent-red)' }}>//</span>
          <span style={{ color: 'var(--accent-cyan)' }}>SHIFT</span>
        </h2>

        <p
          style={{
            maxWidth: 620,
            margin: '0 auto 32px',
            color: 'var(--text-secondary)',
            fontSize: '1.05rem'
          }}
        >
          Entre na arena, domine o triângulo de defesa e desafie o Protocolo Ômega. Código aberto,
          leve e pronto para jogar no desktop ou no navegador.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 14 }}>
          <a
            href={PROJECT_META.releasesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            <Download size={18} />
            Baixar v{PROJECT_META.version}
          </a>
          <a
            href={PROJECT_META.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
          >
            <Github size={18} />
            GitHub Repository
          </a>
          <a
            href={PROJECT_META.studioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
          >
            Bytea TechLab <ExternalLink size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
