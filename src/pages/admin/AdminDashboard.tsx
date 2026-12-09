import { useEffect, useState } from 'react';
import type { AuthUser } from '../auth/Login';
import type { PlacementDrive } from '../student/PlacementDrives';
import { API_BASE_URL } from '../../api';

interface AdminApplicationItem {
  id: number;
  studentId: number;
  driveId: number;
  status: string;
  appliedAt: string;
}

interface AdminDashboardProps {
  user: AuthUser;
}

const STATUS_OPTIONS = ['APPLIED', 'SHORTLISTED', 'SELECTED', 'REJECTED'];

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [drives, setDrives] = useState<PlacementDrive[]>([]);
  const [applications, setApplications] = useState<AdminApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingDrive, setSubmittingDrive] = useState(false);
  const [updatingAppId, setUpdatingAppId] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const [form, setForm] = useState({
    companyName: '',
    roleTitle: '',
    packageLpa: '',
    minCgpa: '',
    maxArrears: '0',
    deadline: '',
    location: '',
    description: '',
  });

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [drivesRes, appsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/drives`),
        fetch(`${API_BASE_URL}/api/applications`),
      ]);

      if (drivesRes.ok) {
        const drivesData = await drivesRes.json();
        setDrives(Array.isArray(drivesData) ? drivesData : []);
      }

      if (appsRes.ok) {
        const appsData = await appsRes.json();
        setApplications(Array.isArray(appsData) ? appsData : []);
      }
    } catch {
      setIsError(true);
      setMessage('Could not load admin dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [user.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreateDrive = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);

    const payload = {
      companyName: form.companyName.trim(),
      roleTitle: form.roleTitle.trim(),
      packageLpa: form.packageLpa === '' ? null : Number(form.packageLpa),
      minCgpa: form.minCgpa === '' ? null : Number(form.minCgpa),
      maxArrears: form.maxArrears === '' ? 0 : Number(form.maxArrears),
      deadline: form.deadline.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
    };

    setSubmittingDrive(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/drives`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setIsError(true);
        setMessage(data.message || 'Failed to create placement drive.');
        return;
      }

      setForm({
        companyName: '',
        roleTitle: '',
        packageLpa: '',
        minCgpa: '',
        maxArrears: '0',
        deadline: '',
        location: '',
        description: '',
      });
      setIsError(false);
      setMessage('Placement drive created successfully.');
      await loadAdminData();
    } catch {
      setIsError(true);
      setMessage('Cannot reach backend server.');
    } finally {
      setSubmittingDrive(false);
    }
  };

  const handleStatusChange = async (appId: number, status: string) => {
    setMessage('');
    setIsError(false);
    setUpdatingAppId(appId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/applications/${appId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setIsError(true);
        setMessage(data.message || 'Failed to update application status.');
        return;
      }

      setIsError(false);
      setMessage(`Application #${appId} updated to ${status}.`);
      await loadAdminData();
    } catch {
      setIsError(true);
      setMessage('Cannot reach backend server.');
    } finally {
      setUpdatingAppId(null);
    }
  };

  const selectedCount = applications.filter((a) => a.status === 'SELECTED').length;
  const shortlistedCount = applications.filter((a) => a.status === 'SHORTLISTED').length;

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '0.92rem',
    color: '#0f172a',
    background: '#ffffff',
    boxSizing: 'border-box',
  };

  return (
    <div style={{ maxWidth: '980px', margin: '24px auto', padding: '0 12px' }}>
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.6rem' }}>Admin Dashboard</h2>
        <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>
          Welcome, {user.name}. Manage campus placement drives and student applications.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '14px',
          marginBottom: '24px',
        }}
      >
        <div
          style={{
            padding: '18px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            background: '#ffffff',
          }}
        >
          <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>Total Drives</p>
          <h3 style={{ margin: '6px 0 0 0', fontSize: '1.6rem', color: '#0f172a' }}>
            {drives.length}
          </h3>
        </div>

        <div
          style={{
            padding: '18px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            background: '#ffffff',
          }}
        >
          <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>Total Applications</p>
          <h3 style={{ margin: '6px 0 0 0', fontSize: '1.6rem', color: '#0f172a' }}>
            {applications.length}
          </h3>
        </div>

        <div
          style={{
            padding: '18px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            background: '#ffffff',
          }}
        >
          <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>Shortlisted</p>
          <h3 style={{ margin: '6px 0 0 0', fontSize: '1.6rem', color: '#a16207' }}>
            {shortlistedCount}
          </h3>
        </div>

        <div
          style={{
            padding: '18px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            background: '#ffffff',
          }}
        >
          <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>Selected</p>
          <h3 style={{ margin: '6px 0 0 0', fontSize: '1.6rem', color: '#15803d' }}>
            {selectedCount}
          </h3>
        </div>
      </div>

      {message && (
        <p
          role="status"
          style={{
            marginBottom: '18px',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '0.9rem',
            color: isError ? '#dc2626' : '#15803d',
            background: isError ? '#fef2f2' : '#f0fdf4',
            border: `1px solid ${isError ? '#fecaca' : '#bbf7d0'}`,
          }}
        >
          {message}
        </p>
      )}

      <form
        onSubmit={handleCreateDrive}
        style={{
          display: 'grid',
          gap: '12px',
          padding: '22px',
          border: '1px solid #e2e8f0',
          borderRadius: '14px',
          background: '#ffffff',
          marginBottom: '26px',
        }}
      >
        <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.15rem' }}>
          Post New Placement Drive
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <input
            name="companyName"
            placeholder="Company Name (e.g., Zoho)"
            value={form.companyName}
            onChange={handleChange}
            required
            style={inputStyle}
          />
          <input
            name="roleTitle"
            placeholder="Role Title (e.g., Software Developer)"
            value={form.roleTitle}
            onChange={handleChange}
            required
            style={inputStyle}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          <input
            name="packageLpa"
            type="number"
            step="0.1"
            min="0"
            placeholder="Package LPA"
            value={form.packageLpa}
            onChange={handleChange}
            style={inputStyle}
          />
          <input
            name="minCgpa"
            type="number"
            step="0.1"
            min="0"
            max="10"
            placeholder="Min CGPA"
            value={form.minCgpa}
            onChange={handleChange}
            style={inputStyle}
          />
          <input
            name="maxArrears"
            type="number"
            min="0"
            placeholder="Max Arrears"
            value={form.maxArrears}
            onChange={handleChange}
            style={inputStyle}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <input
            name="location"
            placeholder="Location (e.g., Chennai)"
            value={form.location}
            onChange={handleChange}
            style={inputStyle}
          />
          <input
            name="deadline"
            placeholder="Deadline (e.g., 2026-12-20)"
            value={form.deadline}
            onChange={handleChange}
            style={inputStyle}
          />
        </div>

        <textarea
          name="description"
          placeholder="Role details, eligibility notes, interview rounds..."
          value={form.description}
          onChange={handleChange}
          rows={3}
          style={inputStyle}
        />

        <button
          type="submit"
          disabled={submittingDrive}
          style={{
            padding: '11px 16px',
            background: submittingDrive ? '#93c5fd' : '#2563eb',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '0.95rem',
            fontWeight: 600,
            cursor: submittingDrive ? 'not-allowed' : 'pointer',
          }}
        >
          {submittingDrive ? 'Publishing Drive...' : 'Create Drive'}
        </button>
      </form>

      <div
        style={{
          padding: '22px',
          border: '1px solid #e2e8f0',
          borderRadius: '14px',
          background: '#ffffff',
        }}
      >
        <h3 style={{ margin: '0 0 14px 0', color: '#0f172a', fontSize: '1.15rem' }}>
          Recent Student Applications
        </h3>

        {loading ? (
          <p style={{ color: '#64748b' }}>Loading applications...</p>
        ) : applications.length === 0 ? (
          <p style={{ color: '#64748b' }}>No applications submitted yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            {applications.map((app) => {
              const drive = drives.find((d) => d.id === app.driveId);
              return (
                <div
                  key={app.id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px 16px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                  }}
                >
                  <div>
                    <strong style={{ color: '#0f172a' }}>
                      {drive ? `${drive.companyName} — ${drive.roleTitle}` : `Drive #${app.driveId}`}
                    </strong>
                    <p style={{ margin: '3px 0 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                      App #{app.id} • Student ID: {app.studentId}
                    </p>
                  </div>

                  <select
                    value={app.status}
                    disabled={updatingAppId === app.id}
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
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}