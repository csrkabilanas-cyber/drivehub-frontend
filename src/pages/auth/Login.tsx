import { useEffect, useState } from 'react';
import LoginBackground from '../../components/LoginBackground';
import { API_BASE_URL } from '../../api';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: 'STUDENT' | 'ADMIN';
  message: string;
}

interface LoginProps {
  onLoginSuccess?: (user: AuthUser) => void;
}

const FONT_FAMILY =
  "'Plus Jakarta Sans', 'Space Grotesk', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

const ROTATING_WORDS = ['Starts Here.', 'Levels Up.', 'Gets Placed.'];

function Login({ onLoginSuccess }: LoginProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<'Student' | 'Admin'>('Student');
  const [wordIndex, setWordIndex] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 900 : false
  );

  useEffect(() => {
    const wordTimer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 2400);
    return () => window.clearInterval(wordTimer);
  }, []);

  useEffect(() => {
    const linkId = 'drivehub-google-fonts';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&family=Space+Grotesk:wght@600;700&display=swap';
      document.head.appendChild(link);
    }

    const styleId = 'drivehub-login-animations';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @keyframes dhFadeUp {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes dhWordSwap {
          0% {
            opacity: 0;
            transform: translateY(12px) skewY(2deg);
          }
          18%, 82% {
            opacity: 1;
            transform: translateY(0) skewY(0deg);
          }
          100% {
            opacity: 0;
            transform: translateY(-12px) skewY(-2deg);
          }
        }
        @keyframes dhGradientFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes dhPulseDot {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.45);
          }
          50% {
            transform: scale(1.16);
            box-shadow: 0 0 0 7px rgba(56, 189, 248, 0);
          }
        }
        .dh-hero-enter {
          animation: dhFadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .dh-card-enter {
          animation: dhFadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
        }
        .dh-animated-phrase {
          display: inline-block;
          background: linear-gradient(90deg, #38bdf8, #818cf8, #22d3ee, #38bdf8);
          background-size: 250% 250%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: dhGradientFlow 4s ease infinite, dhWordSwap 2.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        .dh-pill {
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, background 0.2s ease;
        }
        .dh-pill:hover {
          transform: translateY(-2px);
          background: rgba(56, 189, 248, 0.16) !important;
          border-color: rgba(56, 189, 248, 0.55) !important;
          box-shadow: 0 8px 20px rgba(14, 165, 233, 0.18);
        }
        .dh-submit-btn {
          transition: transform 0.16s ease, box-shadow 0.2s ease, filter 0.2s ease;
        }
        .dh-submit-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          filter: brightness(1.06);
          box-shadow: 0 12px 26px rgba(79, 70, 229, 0.45) !important;
        }
        .dh-input::placeholder {
          color: #64748b;
        }
      `;
      document.head.appendChild(style);
    }

    const handleResize = () => setIsMobile(window.innerWidth <= 900);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    setError('');
    setLoading(true);

    const selectedRole = role.toUpperCase() as 'STUDENT' | 'ADMIN';
    const url =
      mode === 'login'
        ? `${API_BASE_URL}/api/auth/login`
        : `${API_BASE_URL}/api/auth/register`;

    const payload =
      mode === 'login'
        ? { email: email.trim(), password }
        : {
            name: name.trim(),
            email: email.trim(),
            password,
            role: selectedRole,
          };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(
          data.message ||
            (mode === 'login' ? 'Invalid email or password.' : 'Registration failed.')
        );
        setLoading(false);
        return;
      }

      if (mode === 'login' && data.role && data.role !== selectedRole) {
        setError(
          `This account is registered as ${data.role}. Please select ${
            data.role === 'ADMIN' ? 'Admin' : 'Student'
          }.`
        );
        setLoading(false);
        return;
      }

      const authUser: AuthUser = {
        id: data.id,
        name: data.name || name.trim(),
        email: data.email || email.trim(),
        role: data.role || selectedRole,
        message: data.message || 'Success',
      };

      localStorage.setItem('drivehub_user', JSON.stringify(authUser));
      setLoading(false);

      if (onLoginSuccess) {
        onLoginSuccess(authUser);
      }
    } catch {
      setError('Unable to connect to server. Please make sure backend is running.');
      setLoading(false);
    }
  };

  const getInputStyle = (fieldKey: string, extraRightPad = 16): React.CSSProperties => {
    const isFocused = focusedField === fieldKey;
    return {
      width: '100%',
      padding: `13px ${extraRightPad}px 13px 16px`,
      border: `1.5px solid ${isFocused ? '#38bdf8' : 'rgba(148, 163, 184, 0.24)'}`,
      borderRadius: '11px',
      fontSize: '1.02rem',
      fontFamily: FONT_FAMILY,
      fontWeight: 500,
      color: '#f8fafc',
      background: isFocused ? 'rgba(30, 41, 59, 0.95)' : 'rgba(15, 23, 42, 0.72)',
      boxShadow: isFocused ? '0 0 0 4px rgba(56, 189, 248, 0.16)' : 'none',
      outline: 'none',
      transition: 'border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease',
      boxSizing: 'border-box',
    };
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.9rem',
    fontWeight: 600,
    letterSpacing: '0.01em',
    color: '#cbd5e1',
    marginBottom: '7px',
  };

  return (
    <div
      style={{
        position: 'relative',
        overflowX: 'hidden',
        minHeight: '100vh',
        width: '100%',
        background:
          'radial-gradient(circle at 16% 20%, rgba(79, 70, 229, 0.24), transparent 42%), radial-gradient(circle at 84% 78%, rgba(6, 182, 212, 0.18), transparent 45%), linear-gradient(135deg, #070d19 0%, #0f172a 52%, #111c36 100%)',
        fontFamily: FONT_FAMILY,
        boxSizing: 'border-box',
        padding: isMobile ? '14px 12px' : '18px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <LoginBackground />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: '100%',
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: isMobile ? '22px' : '32px',
        }}
      >
        <div
          className="dh-hero-enter"
          style={{
            flex: isMobile ? 'none' : '1 1 62%',
            maxWidth: isMobile ? '100%' : '820px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            color: '#f8fafc',
            padding: isMobile ? '6px 4px' : '8px 12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
            <span
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: '#38bdf8',
                display: 'inline-block',
                flexShrink: 0,
                animation: 'dhPulseDot 2.4s ease-in-out infinite',
              }}
            />
            <span
              style={{
                fontSize: '2.15rem',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: '#f8fafc',
              }}
            >
              Drive<span style={{ color: '#38bdf8' }}>Hub.</span>
            </span>
          </div>

          <h1
            style={{
              fontSize: isMobile ? '2.45rem' : '3.85rem',
              fontWeight: 800,
              lineHeight: 1.07,
              letterSpacing: '-0.035em',
              margin: 0,
              color: '#f8fafc',
            }}
          >
            Your Career Journey
            <br />
            <span key={wordIndex} className="dh-animated-phrase">
              {ROTATING_WORDS[wordIndex]}
            </span>
          </h1>

          <p
            style={{
              fontSize: '1.18rem',
              lineHeight: 1.65,
              color: '#94a3b8',
              margin: 0,
              maxWidth: '680px',
              fontWeight: 400,
            }}
          >
            Discover placement opportunities, connect with companies and build
            your future with DriveHub.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {['Verified Drives', 'One-Click Apply', 'Student & Admin Portal'].map(
              (item) => (
                <span
                  key={item}
                  className="dh-pill"
                  style={{
                    fontSize: '0.92rem',
                    fontWeight: 600,
                    color: '#7dd3fc',
                    background: 'rgba(15, 23, 42, 0.72)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(56, 189, 248, 0.28)',
                    padding: '8px 16px',
                    borderRadius: '999px',
                    cursor: 'default',
                  }}
                >
                  {item}
                </span>
              )
            )}
          </div>

          <p
            style={{
              fontSize: '0.95rem',
              fontWeight: 500,
              color: '#64748b',
              margin: '2px 0 0 0',
            }}
          >
            College Placement Management Portal
          </p>
        </div>

        <div
          className="dh-card-enter"
          style={{
            flex: isMobile ? 'none' : '0 0 470px',
            width: '100%',
            maxWidth: isMobile ? '100%' : '470px',
            background: 'rgba(15, 23, 42, 0.78)',
            backdropFilter: 'blur(18px)',
            padding: isMobile ? '24px 20px' : '32px 34px',
            borderRadius: '20px',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            boxShadow:
              '0 24px 56px rgba(2, 6, 23, 0.65), 0 0 0 1px rgba(56, 189, 248, 0.08)',
            boxSizing: 'border-box',
          }}
        >
          <h2
            style={{
              margin: '0 0 6px 0',
              fontSize: '1.9rem',
              fontWeight: 800,
              letterSpacing: '-0.025em',
              color: '#f8fafc',
            }}
          >
            {mode === 'login' ? 'Welcome Back!' : 'Create Account'}
          </h2>

          <p
            style={{
              margin: '0 0 18px 0',
              color: '#94a3b8',
              fontSize: '1rem',
              fontWeight: 400,
            }}
          >
            {mode === 'login'
              ? 'Sign in to continue to DriveHub'
              : 'Register a new Student or Admin account'}
          </p>

          <label style={labelStyle}>Select Account Type</label>

          <div
            style={{
              position: 'relative',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              padding: '4px',
              background: 'rgba(2, 6, 23, 0.65)',
              borderRadius: '11px',
              marginBottom: '16px',
              border: '1px solid rgba(148, 163, 184, 0.18)',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '4px',
                bottom: '4px',
                left: '4px',
                width: 'calc(50% - 4px)',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
                boxShadow: '0 4px 14px rgba(14, 165, 233, 0.35)',
                transform: role === 'Student' ? 'translateX(0%)' : 'translateX(100%)',
                transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />

            {(['Student', 'Admin'] as const).map((r) => {
              const active = role === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRole(r);
                    setError('');
                  }}
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    padding: '9px 12px',
                    border: 'none',
                    background: 'transparent',
                    color: active ? '#ffffff' : '#94a3b8',
                    borderRadius: '8px',
                    fontSize: '0.98rem',
                    fontFamily: FONT_FAMILY,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'color 0.2s ease',
                  }}
                >
                  {r}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            {mode === 'register' && (
              <div>
                <label style={labelStyle}>Full Name</label>
                <input
                  type="text"
                  className="dh-input"
                  placeholder="Enter your full name"
                  value={name}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                  }}
                  style={getInputStyle('name')}
                />
              </div>
            )}

            <div>
              <label style={labelStyle}>Email Address</label>
              <input
                type="email"
                className="dh-input"
                placeholder="Enter your email"
                value={email}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                style={getInputStyle('email')}
              />
            </div>

            <div>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="dh-input"
                  placeholder={mode === 'login' ? 'Enter your password' : 'Min 8 characters'}
                  value={password}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  style={getInputStyle('password', 58)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#94a3b8',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    fontFamily: FONT_FAMILY,
                    cursor: 'pointer',
                    padding: '4px 6px',
                  }}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                style={{
                  color: '#fca5a5',
                  background: 'rgba(127, 29, 29, 0.35)',
                  border: '1px solid rgba(248, 113, 113, 0.45)',
                  padding: '10px 12px',
                  borderRadius: '9px',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  margin: '2px 0 0 0',
                  animation: 'dhFadeUp 0.22s ease both',
                }}
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="dh-submit-btn"
              style={{
                marginTop: '6px',
                width: '100%',
                padding: '14px 18px',
                background: loading
                  ? '#334155'
                  : 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '11px',
                fontSize: '1.05rem',
                fontFamily: FONT_FAMILY,
                fontWeight: 700,
                letterSpacing: '-0.01em',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 8px 20px rgba(2, 132, 199, 0.32)',
              }}
            >
              {loading
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                  ? `Login as ${role}`
                  : `Register as ${role}`}
            </button>
          </form>

          <p
            style={{
              margin: '18px 0 0 0',
              textAlign: 'center',
              fontSize: '0.94rem',
              color: '#94a3b8',
            }}
          >
            {mode === 'login' ? (
              <>
                New to DriveHub?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#38bdf8',
                    fontWeight: 700,
                    fontFamily: FONT_FAMILY,
                    cursor: 'pointer',
                    padding: 0,
                    fontSize: '0.94rem',
                  }}
                >
                  Create Account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#38bdf8',
                    fontWeight: 700,
                    fontFamily: FONT_FAMILY,
                    cursor: 'pointer',
                    padding: 0,
                    fontSize: '0.94rem',
                  }}
                >
                  Sign In
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;