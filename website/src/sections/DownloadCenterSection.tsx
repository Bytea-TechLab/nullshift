import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileCode2,
  Github,
  Globe,
  Monitor,
  ShieldCheck,
  Star
} from 'lucide-react';
import { CHANGELOG_ENTRIES, PROJECT_META } from '../data/gameData';
import { HudSectionHeader } from '../components/HudSectionHeader';

export function DownloadCenterSection() {
  const [openVersion, setOpenVersion] = useState<string>('v4.0.0');

  return (
    <section id="download" className="section">
      <div className="container">
        <HudSectionHeader
          kicker="SEC-07 // DOWNLOAD CENTER & GITHUB"
          titlePrefix="Baixe, Compile"
          titleAccent="ou Inspecione o Código."
          lead="NULL//SHIFT é código aberto sob licença MIT. Acesse o repositório oficial no GitHub, acompanhe as Releases v4.0.0 ou rode o projeto localmente em segundos."
        />

        {/* Two-column Distribution Cards */}
        <div className="download-grid">
          {/* Card 1: Desktop Electron */}
          <article className="tech-card download-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 14
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.76rem',
                    color: 'var(--accent-cyan)',
                    letterSpacing: '0.12em'
                  }}
                >
                  <Monitor size={16} /> DESKTOP // ELECTRON
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    padding: '4px 10px',
                    background: 'rgba(0, 229, 255, 0.12)',
                    border: '1px solid var(--border-tech)',
                    color: 'var(--accent-cyan)'
                  }}
                >
                  v{PROJECT_META.version}
                </span>
              </div>

              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.55rem', textTransform: 'uppercase', marginBottom: 8 }}>
                Versão Desktop (Offline)
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: 18 }}>
                Executável dedicado sem barra de menu, suporte a tela cheia (<code style={{ color: 'var(--text-primary)' }}>F11</code>),
                funcionamento 100% offline e verificação por checksums <code style={{ color: 'var(--text-primary)' }}>SHA256SUMS.txt</code>.
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.76rem',
                  padding: 14,
                  background: 'rgba(5, 7, 14, 0.72)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>WINDOWS SETUP</span>
                  <strong>{PROJECT_META.windowsSetupSize} (x64)</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>WINDOWS PORTÁTIL</span>
                  <strong>{PROJECT_META.windowsPortableSize} (x64)</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>LINUX / MACOS</span>
                  <strong>AppImage / DMG (CI)</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>ATUALIZAÇÃO</span>
                  <strong>{PROJECT_META.lastUpdated}</strong>
                </div>
              </div>

              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 12 }}>
                <ShieldCheck size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 5 }} />
                Executáveis independentes sem certificado pago exibem aviso padrão do SmartScreen/Gatekeeper.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <a
                href={PROJECT_META.downloadWinSetupUrl}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                <Download size={17} />
                Baixar Instalador Windows (.exe)
              </a>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <a
                  href={PROJECT_META.downloadWinPortableUrl}
                  className="btn btn-outline"
                  style={{ flex: 1, padding: '11px 16px', fontSize: '0.8rem' }}
                >
                  <Download size={15} />
                  Portátil (.exe)
                </a>
                <a
                  href={PROJECT_META.downloadLinuxUrl}
                  className="btn btn-outline"
                  style={{ flex: 1, padding: '11px 16px', fontSize: '0.8rem' }}
                >
                  <Download size={15} />
                  Linux (.AppImage)
                </a>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-muted)', paddingTop: 4 }}>
                <a href={PROJECT_META.downloadSha256Url} style={{ color: 'var(--accent-cyan)' }}>
                  SHA256SUMS.txt ↗
                </a>
                <a href={PROJECT_META.releasesUrl} target="_blank" rel="noopener noreferrer">
                  Ver página de Releases ↗
                </a>
              </div>
            </div>
          </article>

          {/* Card 2: Web Portable & Source */}
          <article className="tech-card download-card" style={{ borderTop: '3px solid var(--accent-red)' }}>
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 14
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.76rem',
                    color: 'var(--accent-red)',
                    letterSpacing: '0.12em'
                  }}
                >
                  <Globe size={16} /> WEB PORTÁVEL &amp; CÓDIGO-FONTE
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    padding: '4px 10px',
                    background: 'rgba(255, 0, 85, 0.14)',
                    border: '1px solid var(--border-danger)',
                    color: '#ff6d9c'
                  }}
                >
                  {PROJECT_META.webBundleSize}
                </span>
              </div>

              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.55rem', textTransform: 'uppercase', marginBottom: 8 }}>
                Navegador &amp; Build Local
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: 18 }}>
                Roda em qualquer navegador moderno (Chrome, Edge, Firefox, Safari) em desktop ou
                mobile. Clone o repositório e inicie em menos de 30 segundos com Node.js 20+.
              </p>

              <pre
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  padding: 14,
                  background: '#04060b',
                  border: '1px solid var(--border-subtle)',
                  color: '#c9dcff',
                  overflowX: 'auto',
                  lineHeight: 1.55
                }}
              >
{`git clone ${PROJECT_META.repoUrl}.git
cd nullshift
npm install
npm run dev`}
              </pre>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a
                href={PROJECT_META.downloadWebZipUrl}
                className="btn btn-danger"
                style={{ flex: 1 }}
              >
                <Download size={17} />
                Baixar Web (.zip)
              </a>
              <a
                href={PROJECT_META.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
              >
                <FileCode2 size={16} />
                View Source
              </a>
            </div>
          </article>
        </div>

        {/* GitHub Integration Strip */}
        <div className="tech-card github-strip">
          <div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                letterSpacing: '0.16em',
                color: 'var(--accent-cyan)',
                marginBottom: 4
              }}
            >
              OPEN SOURCE REPOSITORY // BYTEA-TECHLAB/NULLSHIFT
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', textTransform: 'uppercase' }}>
              Acompanhe o Desenvolvimento no GitHub
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
              Licença MIT • {PROJECT_META.automatedTests} • Versão {PROJECT_META.version} • Atualizado em {PROJECT_META.lastUpdated}
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <a
              href={PROJECT_META.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{ padding: '12px 22px', fontSize: '0.86rem' }}
            >
              <Star size={16} /> Star on GitHub
            </a>
            <a
              href={PROJECT_META.issuesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
              style={{ padding: '12px 22px', fontSize: '0.86rem' }}
            >
              <Github size={16} /> Report an Issue
            </a>
          </div>
        </div>

        {/* Version & Update History (Changelog) */}
        <div className="tech-card changelog-box">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 18
            }}
          >
            <div>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  letterSpacing: '0.14em',
                  color: 'var(--accent-cyan)'
                }}
              >
                VERSION &amp; UPDATE SYSTEM
              </span>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', textTransform: 'uppercase' }}>
                Histórico de Versões (Changelog)
              </h3>
            </div>
            <a
              href={PROJECT_META.changelogUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                color: 'var(--accent-cyan)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              Ver CHANGELOG.md completo <ExternalLink size={14} />
            </a>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {CHANGELOG_ENTRIES.map((entry) => {
              const isOpen = openVersion === entry.version;
              return (
                <div
                  key={entry.version}
                  style={{
                    border: '1px solid var(--border-subtle)',
                    background: 'rgba(5, 7, 14, 0.72)'
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenVersion(isOpen ? '' : entry.version)}
                    aria-expanded={isOpen}
                    style={{
                      width: '100%',
                      padding: '16px 18px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontFamily: 'var(--font-logo)',
                          fontWeight: 800,
                          color: 'var(--accent-cyan)'
                        }}
                      >
                        {entry.version}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {entry.date}
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.68rem',
                          padding: '2px 8px',
                          background: 'rgba(0, 229, 255, 0.12)',
                          color: 'var(--accent-cyan)'
                        }}
                      >
                        {entry.status}
                      </span>
                    </div>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>

                  {isOpen && (
                    <ul
                      style={{
                        listStyle: 'none',
                        padding: '0 18px 18px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                        borderTop: '1px solid var(--border-subtle)',
                        paddingTop: 14
                      }}
                    >
                      {entry.highlights.map((h) => (
                        <li key={h} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                          <span style={{ color: 'var(--accent-cyan)', marginRight: 8 }}>▸</span>
                          {h}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
