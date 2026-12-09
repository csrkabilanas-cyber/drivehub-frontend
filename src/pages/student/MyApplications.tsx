import { useEffect, useMemo, useState } from 'react';
import type { AuthUser } from '../auth/Login';
import type { PlacementDrive } from './PlacementDrives';
import { API_BASE_URL } from '../../api';

interface ApplicationItem {
  id: number;
  studentId: number;
  driveId: number;
  status: string;
  appliedAt: string;
}

interface MyApplicationsProps {
  user: AuthUser;
}

const STATUS_OPTIONS = ['APPLIED', 'SHORTLISTED', 'SELECTED', 'REJECTED'];

const STATUS_STYLES: Record<string, { bg: string; color: string; border: string }> = {
  APPLIED: { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  SHORTLISTED: { bg: '#fefce8', color: '#a16207', border: '#fde047' },
  SELECTED: { bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' },
  REJECTED: { bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
};

export default function MyApplications({ user }: MyApplicationsProps) {
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [drivesMap, setDrivesMap] = useState<Record<number, PlacementDrive>>({});
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [msg, setMsg] = useState('');
  const [isError, setIsError] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const drivesRes = await fetch(`${API_BASE_URL}/api/drives`);
      if (drivesRes.ok) {
        const drivesData: PlacementDrive[] = await drivesRes.json();
        const map: Record<number, PlacementDrive> = {};
        if (Array.isArray(drivesData)) {
          drivesData.forEach((d) => {
            map[d.id] = d;
          });
        }
        setDrivesMap(map);
      }

      const appUrl =
        user.role === 'ADMIN'
          ? `${API_BASE_URL}/api/applications`
          : `${API_BASE_URL}/api/applications/student/${user.id}`;

      const appsRes = await fetch(appUrl);
      if (appsRes.ok) {
        const appsData: ApplicationItem[] = await appsRes.json();
        setApplications(Array.isArray(appsData) ? appsData : []);
      }
    } catch {
      setIsError(true);
      setMsg('Failed to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user.id, user.role]);

  const filteredApplications = useMemo(() => {
    if (statusFilter === 'ALL') return applications;
    return applications.filter((a) => a.status === statusFilter);
  }, [applications, statusFilter]);

  const handleStatusChange = async (appId: number, status: string) => {
    setMsg('');
    setIsError(false);
    setUpdatingId(appId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/applications/${appId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setIsError(false);
        setMsg(`Application #${appId} marked as ${status}.`);
        await loadData();
      } else {
        setIsError(true);
        setMsg(data.message || 'Could not update status.');
      }
    } catch {
      setIsError(true);
      setMsg('Cannot reach backend server.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div style={{ maxWidth: '920px', margin: '24px auto', padding: '0 8px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '18px',
        }}
      >
        <div>
          <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.5rem' }}>
            {user.role === 'ADMIN' ? 'All Student Applications' : 'My Applications'}
          </h2>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.88rem' }}>
            {user.role === 'ADMIN'
              ? 'Review student applications and update recruitment status.'
              : 'Track your submitted drive applications and selection status.'}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {['ALL', ...STATUS_OPTIONS].map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '999px',
                  border: active ? '1px solid #2563eb' : '1px solid #cbd5e1',
                  background: active ? '#2563eb' : 'rgba(255,255,255,0.9)',
                  color: active ? '#ffffff' : '#334155',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {msg && (
        <p
          role="status"
          style={{
            marginBottom: '14px',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '0.88rem',
            color: isError ? '#dc2626' : '#15803d',
            background: isError ? '#fef2f2' : '#f0fdf4',
            border: `1px solid ${isError ? '#fecaca' : '#bbf7d0'}`,
          }}
        >
          {msg}
        </p>
      )}

      {loading ? (
        <p style={{ color: '#475569' }}>Loading applications...</p>
      ) : filteredApplications.length === 0 ? (
        <p style={{ color: '#64748b' }}>No applications found for this filter.</p>
      ) : (
        <div style={{ display: 'grid', gap: '12px' }}>
          {filteredApplications.map((app) => {
            const drive = drivesMap[app.driveId];
            const badge = STATUS_STYLES[app.status] || {
              bg: '#f1f5f9',
              color: '#334155',
              border: '#cbd5e1',
            };
            return (
              <div
                key={app.id}
                style={{
                  border: '1px solid #e2e8f0',
                  padding: '16px 20px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.96)',
                  boxShadow: '0 6px 18px rgba(15, 23, 42, 0.05)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div>
                  <h3 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '1.1rem' }}>
                    {drive ? `${drive.companyName} — ${drive.roleTitle}` : `Drive #${app.driveId}`}
                  </h3>
                  <p style={{ margin: 0, color: '#64748b', fontSize: '0.86rem' }}>
                    {user.role === 'ADMIN' && (
                      <>
                        <strong>Student ID:</strong> {app.studentId} &nbsp;|&nbsp;
                      </>
                    )}
                    <strong>Application ID:</strong> #{app.id}
                    {app.appliedAt && (
                      <>
                        {' '}
                        &nbsp;|&nbsp; <strong>Applied:</strong>{' '}
                        {new Date(app.appliedAt).toLocaleDateString()}
                      </>
                    )}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    style={{
                      padding: '5px 12px',
                      borderRadius: '999px',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      background: badge.bg,
                      color: badge.color,
                      border: `1px solid ${badge.border}`,
                    }}
                  >
                    {app.status}
                  </span>

                  {user.role === 'ADMIN' && (
                    <select
                      value={app.status}
                      disabled={updatingId === app.id}
                      onChange={(e) => handleStatusChange(app.id, e.target.value)}
                      style={{
                        padding: '7px 10px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.86rem',
                        fontWeight: 600,
                        color: '#0f172a',
                        background: '#ffffff',
                        cursor: 'pointer',
                      }}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}