
import { useEffect, useMemo, useState } from 'react';
import type { AuthUser } from '../auth/Login';
import { API_BASE_URL } from '../../api';

export interface PlacementDrive {
  id: number;
  companyName: string;
  roleTitle: string;
  packageLpa: number | null;
  minCgpa: number | null;
  maxArrears: number | null;
  deadline: string;
  location: string;
  description: string;
}

interface StudentEligibility {
  cgpa: number | null;
  arrears: number | null;
}

interface PlacementDrivesProps {
  user: AuthUser;
}

export default function PlacementDrives({ user }: PlacementDrivesProps) {
  const [drives, setDrives] = useState<PlacementDrive[]>([]);
  const [appliedDriveIds, setAppliedDriveIds] = useState<number[]>([]);
  const [studentProfile, setStudentProfile] = useState<StudentEligibility | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittingDrive, setSubmittingDrive] = useState(false);
  const [applyingDriveId, setApplyingDriveId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [eligibleOnly, setEligibleOnly] = useState(false);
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

  const loadDrivesAndApplications = async () => {
    setLoading(true);
    try {
      const drivesRes = await fetch(`${API_BASE_URL}/api/drives`);
      if (drivesRes.ok) {
        const data = await drivesRes.json();
        setDrives(Array.isArray(data) ? data : []);
      }

      if (user.role === 'STUDENT') {
        const [appsRes, profRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/applications/student/${user.id}`),
          fetch(`${API_BASE_URL}/api/students/user/${user.id}`),
        ]);

        if (appsRes.ok) {
          const apps = await appsRes.json();
          if (Array.isArray(apps)) {
            setAppliedDriveIds(apps.map((a: { driveId: number }) => a.driveId));
          }
        }

        if (profRes.ok) {
          const prof = await profRes.json();
          if (prof) {
            setStudentProfile({
              cgpa: prof.cgpa != null ? Number(prof.cgpa) : null,
              arrears: prof.arrears != null ? Number(prof.arrears) : null,
            });
          }
        }
      }
    } catch {
      setIsError(true);
      setMessage('Could not load placement drives.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDrivesAndApplications();
  }, [user.id, user.role]);

  const isEligible = (d: PlacementDrive): boolean => {
    if (user.role !== 'STUDENT' || !studentProfile) return true;
    if (d.minCgpa != null && studentProfile.cgpa != null && studentProfile.cgpa < d.minCgpa) {
      return false;
    }
    if (
      d.maxArrears != null &&
      studentProfile.arrears != null &&
      studentProfile.arrears > d.maxArrears
    ) {
      return false;
    }
    return true;
  };

  const filteredDrives = useMemo(() => {
    const q = search.trim().toLowerCase();
    return drives.filter((d) => {
      const matchesText =
        !q ||
        d.companyName?.toLowerCase().includes(q) ||
        d.roleTitle?.toLowerCase().includes(q) ||
        d.location?.toLowerCase().includes(q);
      if (!matchesText) return false;
      if (user.role === 'STUDENT' && eligibleOnly && !isEligible(d)) return false;
      return true;
    });
  }, [drives, search, eligibleOnly, studentProfile, user.role]);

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
        setMessage(data.message || 'Failed to create drive.');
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
      setMessage('Placement drive created.');
      await loadDrivesAndApplications();
    } catch {
      setIsError(true);
      setMessage('Cannot reach backend server.');
    } finally {
      setSubmittingDrive(false);
    }
  };

  const handleApply = async (driveId: number) => {
    setMessage('');
    setIsError(false);
    setApplyingDriveId(driveId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/applications/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: user.id,
          driveId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setIsError(true);
        setMessage(data.message || 'Could not apply.');
        return;
      }
      setIsError(false);
      setMessage('Applied successfully.');
      await loadDrivesAndApplications();
    } catch {
      setIsError(true);
      setMessage('Cannot reach backend server.');
    } finally {
      setApplyingDriveId(null);
    }
  };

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
            Placement Drives
          </h2>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.88rem' }}>
            {user.role === 'ADMIN'
              ? 'Post new campus placement drives and manage openings.'
              : 'Browse active drives and apply with one click.'}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <input
            placeholder="Search company, role, location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ ...inputStyle, width: '230px' }}
          />
          {user.role === 'STUDENT' && (
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.86rem',
                fontWeight: 600,
                color: '#334155',
                background: 'rgba(255,255,255,0.9)',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={eligibleOnly}
                onChange={(e) => setEligibleOnly(e.target.checked)}
              />
              Eligible Only
            </label>
          )}
        </div>
      </div>

      {user.role === 'ADMIN' && (
        <form
          onSubmit={handleCreateDrive}
          style={{
            display: 'grid',
            gap: '12px',
            maxWidth: '580px',
            padding: '22px 24px',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            background: 'rgba(255, 255, 255, 0.96)',
            boxShadow: '0 10px 26px rgba(15, 23, 42, 0.06)',
            marginBottom: '24px',
          }}
        >
          <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.15rem' }}>
            Post New Drive (Admin)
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
              placeholder="Deadline (e.g., 2026-12-10)"
              value={form.deadline}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
          <textarea
            name="description"
            placeholder="Job description / notes"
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
            {submittingDrive ? 'Creating...' : 'Create Drive'}
          </button>
        </form>
      )}

      {message && (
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
          {message}
        </p>
      )}

      {loading ? (
        <p style={{ color: '#475569' }}>Loading drives...</p>
      ) : filteredDrives.length === 0 ? (
        <p style={{ color: '#64748b' }}>No matching placement drives available.</p>
      ) : (
        <div style={{ display: 'grid', gap: '14px' }}>
          {filteredDrives.map((d) => {
            const alreadyApplied = appliedDriveIds.includes(d.id);
            const eligible = isEligible(d);
            return (
              <div
                key={d.id}
                style={{
                  border: '1px solid #e2e8f0',
                  padding: '18px 20px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.96)',
                  boxShadow: '0 6px 18px rgba(15, 23, 42, 0.05)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.15rem' }}>
                    {d.companyName} — {d.roleTitle}
                  </h3>
                  {user.role === 'STUDENT' && studentProfile && (
                    <span
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        padding: '4px 10px',
                        borderRadius: '999px',
                        background: eligible ? '#dcfce7' : '#fee2e2',
                        color: eligible ? '#15803d' : '#b91c1c',
                      }}
                    >
                      {eligible ? 'Eligible' : 'Criteria Not Met'}
                    </span>
                  )}
                </div>

                <p style={{ margin: '8px 0 4px 0', color: '#334155', fontSize: '0.9rem' }}>
                  <strong>Package:</strong> {d.packageLpa ?? 'N/A'} LPA &nbsp;|&nbsp;
                  <strong>Min CGPA:</strong> {d.minCgpa ?? 'Any'} &nbsp;|&nbsp;
                  <strong>Max Arrears:</strong> {d.maxArrears ?? 'Any'}
                </p>
                <p style={{ margin: '0 0 8px 0', color: '#64748b', fontSize: '0.88rem' }}>
                  <strong>Location:</strong> {d.location || 'N/A'} &nbsp;|&nbsp;
                  <strong>Deadline:</strong> {d.deadline || 'N/A'}
                </p>
                {d.description && (
                  <p style={{ margin: '0 0 12px 0', color: '#475569', fontSize: '0.9rem' }}>
                    {d.description}
                  </p>
                )}

                {user.role === 'STUDENT' && (
                  <button
                    type="button"
                    disabled={alreadyApplied || applyingDriveId === d.id}
                    onClick={() => handleApply(d.id)}
                    style={{
                      padding: '8px 16px',
                      background: alreadyApplied ? '#94a3b8' : '#2563eb',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      cursor: alreadyApplied ? 'default' : 'pointer',
                    }}
                  >
                    {alreadyApplied
                      ? 'Applied'
                      : applyingDriveId === d.id
                        ? 'Applying...'
                        : 'Apply Now'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}