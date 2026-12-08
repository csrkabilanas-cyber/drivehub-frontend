import { useEffect } from 'react';
import PortalBackground from './PortalBackground';

interface PortalLayoutProps {
  userName: string;
  userEmail: string;
  role: 'STUDENT' | 'ADMIN';
  onLogout: () => void;
  children: React.ReactNode;
}

const FONT_FAMILY =
  "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

function PortalLayout({
  userName,
  userEmail,
  role,
  onLogout,
  children,
}: PortalLayoutProps) {
  useEffect(() => {
    const linkId = 'drivehub-google-fonts';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap';
      document.head.appendChild(link);
    }

    const styleId = 'drivehub-portal-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @keyframes dhPortalEnter {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .dh-portal-enter {
          animation: dhPortalEnter 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .dh-portal-card {
          background: rgba(15, 23, 42, 0.78) !important;
          backdrop-filter: blur(16px);
          border: 1px solid rgba(148, 163, 184, 0.2) !important;
          color: #f8fafc !important;
          border-radius: 16px !important;
          transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .dh-portal-card:hover {
          border-color: rgba(56, 189, 248, 0.38) !important;
          box-shadow: 0 14px 32px rgba(2, 6, 23, 0.55);
        }
        .dh-portal-btn-logout:hover {
          background: rgba(239, 68, 68, 0.22) !important;
          border-color: rgba(248, 113, 113, 0.5) !important;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  return (
    <div
      style={{
        position: 'relative',
        minHeight: '100vh',
        width: '100%',
        overflowX: 'hidden',
        background:
          'radial-gradient(circle at 15% 18%, rgba(79, 70, 229, 0.24), transparent 42%), radial-gradient(circle at 85% 80%, rgba(6, 182, 212, 0.18), transparent 45%), linear-gradient(135deg, #070d19 0%, #0f172a 52%, #111c36 100%)',
        color: '#f8fafc',
        fontFamily: FONT_FAMILY,
        boxSizing: 'border-box',
        padding: '12px 18px',
      }}
    >
      <PortalBackground />

      <div
        className="dh-portal-enter"
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            padding: '14px 20px',
            borderRadius: '16px',
            background: 'rgba(15, 23, 42, 0.82)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(148, 163, 184, 0.2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              style={{
                fontSize: '1.5rem',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: '#f8fafc',
              }}
            >
              Drive<span style={{ color: '#38bdf8' }}>Hub.</span>
            </span>
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                color: role === 'ADMIN' ? '#fcd34d' : '#7dd3fc',
                background:
                  role === 'ADMIN'
                    ? 'rgba(245, 158, 11, 0.16)'
                    : 'rgba(56, 189, 248, 0.15)',
                border:
                  role === 'ADMIN'
                    ? '1px solid rgba(251, 191, 36, 0.35)'
                    : '1px solid rgba(56, 189, 248, 0.35)',
                padding: '4px 10px',
                borderRadius: '999px',
              }}
            >
              {role}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#f8fafc' }}>
                {userName}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{userEmail}</div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="dh-portal-btn-logout"
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border: '1px solid rgba(248, 113, 113, 0.35)',
                background: 'rgba(127, 29, 29, 0.28)',
                color: '#fca5a5',
                fontSize: '0.86rem',
                fontWeight: 600,
                fontFamily: FONT_FAMILY,
                cursor: 'pointer',
                transition: 'background 0.2s ease, border-color 0.2s ease',
              }}
            >
              Logout
            </button>
          </div>
        </header>

        <main style={{ width: '100%' }}>{children}</main>
      </div>
    </div>
  );
}

export default PortalLayout;