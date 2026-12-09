import { useEffect, useState } from 'react';
import type { AuthUser } from '../auth/Login';
import { API_BASE_URL } from '../../api';

interface DashboardProps {
  user: AuthUser;
  onNavigate: (tab: 'dashboard' | 'drives' | 'applications' | 'profile') => void;
}

export default function Dashboard({ user, onNavigate }: DashboardProps) {
  const [driveCount, setDriveCount] = useState(0);
  const [appCount, setAppCount] = useState(0);
  const [profileComplete, setProfileComplete] = useState(false);

  useEffect(() => {
    let active = true;

    fetch(`${API_BASE_URL}/api/drives`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setDriveCount(data.length);
      })
      .catch(() => {});

    const appUrl =
      user.role === 'ADMIN'
        ? `${API_BASE_URL}/api/applications`
        : `${API_BASE_URL}/api/applications/student/${user.id}`;

    fetch(appUrl)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setAppCount(data.length);
      })
      .catch(() => {});

    if (user.role === 'STUDENT') {
      fetch(`${API_BASE_URL}/api/students/user/${user.id}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active) return;
          const isComplete = Boolean(
            data &&
              String(data.registerNo ?? '').trim() &&
              String(data.department ?? '').trim() &&
              data.cgpa != null
          );
          setProfileComplete(isComplete);
        })
        .catch(() => {
          if (active) setProfileComplete(false);
        });
    }

    return () => {
      active = false;
    };
  }, [user.id, user.role]);

  return (
    <div className="dashboard-overview">
      <div className="overview-header">
        <div>
          <h2>Overview</h2>
          <p className="overview-subtitle">
            {user.role === 'ADMIN'
              ? 'Manage placement drives, review applicants, and track hiring progress.'
              : 'Track placement drives, your applications, and profile readiness.'}
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card" onClick={() => onNavigate('drives')}>
          <h3>Active Drives</h3>
          <p className="stat-number">{driveCount}</p>
          <span className="stat-link">View all drives →</span>
        </div>

        <div className="stat-card" onClick={() => onNavigate('applications')}>
          <h3>{user.role === 'ADMIN' ? 'Total Applications' : 'My Applications'}</h3>
          <p className="stat-number">{appCount}</p>
          <span className="stat-link">Track status →</span>
        </div>

        {user.role === 'STUDENT' && (
          <div className="stat-card" onClick={() => onNavigate('profile')}>
            <h3>Profile Status</h3>
            <p className={`stat-status ${profileComplete ? 'complete' : 'incomplete'}`}>
              {profileComplete ? 'Completed' : 'Incomplete'}
            </p>
            <span className="stat-link">Update details →</span>
          </div>
        )}
      </div>
    </div>
  );
}