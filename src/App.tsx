import { useEffect, useState } from 'react';
import Login, { type AuthUser } from './pages/auth/Login';
import Dashboard from './pages/student/Dashboard';
import Profile from './pages/student/Profile';
import PlacementDrives from './pages/student/PlacementDrives';
import MyApplications from './pages/student/MyApplications';
import PortalBackground from './components/PortalBackground';
import './App.css';

export type Tab = 'dashboard' | 'drives' | 'applications' | 'profile';

function loadSavedUser(): AuthUser | null {
  try {
    const saved = localStorage.getItem('drivehub_user');
    if (!saved) return null;
    const parsed = JSON.parse(saved) as AuthUser;
    if (!parsed || (parsed.role !== 'STUDENT' && parsed.role !== 'ADMIN')) {
      localStorage.removeItem('drivehub_user');
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem('drivehub_user');
    return null;
  }
}

function App() {
  const [user, setUser] = useState<AuthUser | null>(loadSavedUser);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  useEffect(() => {
    if (user?.role === 'ADMIN' && activeTab === 'profile') {
      setActiveTab('dashboard');
    }
  }, [user?.role, activeTab]);

  const handleLoginSuccess = (loggedInUser: AuthUser) => {
    localStorage.setItem('drivehub_user', JSON.stringify(loggedInUser));
    setActiveTab('dashboard');
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('drivehub_user');
    setActiveTab('dashboard');
    setUser(null);
  };

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-container" style={{ position: 'relative', zIndex: 1 }}>
      <PortalBackground />

      <header className="top-navbar">
        <div className="brand">
          <h1>DriveHub</h1>
          <span className="role-badge">{user.role}</span>
        </div>
        <div className="user-info">
          <span>
            {user.name} ({user.email})
          </span>
          <button type="button" className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <nav className="nav-tabs">
        <button
          type="button"
          className={activeTab === 'dashboard' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          type="button"
          className={activeTab === 'drives' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('drives')}
        >
          Placement Drives
        </button>
        <button
          type="button"
          className={activeTab === 'applications' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('applications')}
        >
          {user.role === 'ADMIN' ? 'All Applications' : 'My Applications'}
        </button>
        {user.role === 'STUDENT' && (
          <button
            type="button"
            className={activeTab === 'profile' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('profile')}
          >
            My Profile
          </button>
        )}
      </nav>

      <main className="main-content">
        {activeTab === 'dashboard' && <Dashboard user={user} onNavigate={setActiveTab} />}
        {activeTab === 'drives' && <PlacementDrives user={user} />}
        {activeTab === 'applications' && <MyApplications user={user} />}
        {activeTab === 'profile' && user.role === 'STUDENT' && <Profile user={user} />}
      </main>
    </div>
  );
}

export default App;