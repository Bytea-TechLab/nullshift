import { PROJECT_META } from '../data/gameData';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand Column */}
          <div>
            <a href="#top" className="brand-logo" style={{ marginBottom: 14 }}>
              <span>NULL</span>
              <span className="slash">//</span>
              <span className="shift">SHIFT</span>
            </a>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 12, maxWidth: 280 }}>
              Jogo de luta sci-fi 1v1 com simulação determinística a 60Hz, animação esquelética 2D
              procedural e áudio via Web Audio API.
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 14 }}>
              Criado por {PROJECT_META.author} — {PROJECT_META.studio}.
            </p>
          </div>

          {/* GAME */}
          <div className="footer-col">
            <h4>GAME</h4>
            <ul>
              <li><a href="#overview">Overview</a></li>
              <li><a href="#fighters">Fighters</a></li>
              <li><a href="#combat">Combat System</a></li>
              <li><a href="#showcase">Gameplay</a></li>
              <li><a href="#download">Download</a></li>
            </ul>
          </div>

          {/* COMMUNITY & DEVELOPMENT */}
          <div className="footer-col">
            <h4>COMMUNITY &amp; DEV</h4>
            <ul>
              <li>
                <a href={PROJECT_META.repoUrl} target="_blank" rel="noopener noreferrer">
                  GitHub Repository
                </a>
              </li>
              <li>
                <a href={PROJECT_META.releasesUrl} target="_blank" rel="noopener noreferrer">
                  Releases
                </a>
              </li>
              <li>
                <a href={PROJECT_META.changelogUrl} target="_blank" rel="noopener noreferrer">
                  Changelog
                </a>
              </li>
              <li>
                <a href={PROJECT_META.issuesUrl} target="_blank" rel="noopener noreferrer">
                  Report an Issue
                </a>
              </li>
            </ul>
          </div>

          {/* BYTEA TECHLAB */}
          <div className="footer-col">
            <h4>BYTEA TECHLAB</h4>
            <ul>
              <li>
                <a href={PROJECT_META.studioUrl} target="_blank" rel="noopener noreferrer">
                  Official Website
                </a>
              </li>
              <li>
                <a href={PROJECT_META.studioGithubUrl} target="_blank" rel="noopener noreferrer">
                  GitHub Organization
                </a>
              </li>
              <li>
                <a href={PROJECT_META.studioUrl} target="_blank" rel="noopener noreferrer">
                  Projects Portfolio
                </a>
              </li>
            </ul>
          </div>

          {/* INFORMATION */}
          <div className="footer-col">
            <h4>INFORMATION</h4>
            <ul>
              <li>Version: v{PROJECT_META.version}</li>
              <li>Last Updated: {PROJECT_META.lastUpdated}</li>
              <li>Platforms: Web, Windows, Linux, macOS</li>
              <li>
                <a
                  href={`${PROJECT_META.repoUrl}/blob/main/CREDITS.md`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Credits &amp; License ({PROJECT_META.license})
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div>
            NULL//SHIFT — Developed by{' '}
            <a
              href={PROJECT_META.studioUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--accent-cyan)', textDecoration: 'underline', textUnderlineOffset: 3 }}
            >
              Bytea TechLab
            </a>
            .
          </div>
          <div>© 2026 Mateus Mendes • MIT License</div>
        </div>
      </div>
    </footer>
  );
}
