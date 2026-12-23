import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { ShowcaseItem } from '../data/gameData';

interface LightboxModalProps {
  item: ShowcaseItem | null;
  onClose: () => void;
}

export function LightboxModal({ item, onClose }: LightboxModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
            gap: 16
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                color: 'var(--accent-cyan)',
                letterSpacing: '0.14em',
                textTransform: 'uppercase'
              }}
            >
              MEDIA VIEWER // {item.category}
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>{item.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar visualização"
            className="btn-outline"
            style={{ padding: 10, display: 'inline-flex' }}
          >
            <X size={20} />
          </button>
        </div>
        <img src={item.src} alt={item.title} className="lightbox-img" />
        <p style={{ marginTop: 12, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          {item.caption}
        </p>
      </div>
    </div>
  );
}
