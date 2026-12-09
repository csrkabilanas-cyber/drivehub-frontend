import { useEffect, useState } from 'react';
import type { AuthUser } from '../auth/Login';
import { API_BASE_URL } from '../../api';

interface StudentProfileData {
  userId: number;
  registerNo: string;
  department: string;
  cgpa: string;
  arrears: string;
  skills: string;
  resumeUrl: string;
}

interface ProfileProps {
  user: AuthUser;
}

export default function Profile({ user }: ProfileProps) {
  const [form, setForm] = useState<StudentProfileData>({
    userId: user.id,
    registerNo: '',
    department: '',
    cgpa: '',
    arrears: '0',
    skills: '',
    resumeUrl: '',
  });
  const [statusMsg, setStatusMsg] = useState('');
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetch(`${API_BASE_URL}/api/students/user/${user.id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setForm({
          userId: user.id,
          registerNo: data.registerNo ?? '',
          department: data.department ?? '',
          cgpa: data.cgpa != null ? String(data.cgpa) : '',
          arrears: data.arrears != null ? String(data.arrears) : '0',
          skills: data.skills ?? '',
          resumeUrl: data.resumeUrl ?? '',
        });
      })
      .catch(() => {
        if (active) {
          setIsError(true);
          setStatusMsg('Could not load existing profile details.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (statusMsg) {
      setStatusMsg('');
      setIsError(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMsg('');
    setIsError(false);

    const cgpaNum = Number(form.cgpa);
    const arrearsNum = form.arrears === '' ? 0 : Number(form.arrears);

    if (!form.registerNo.trim() || !form.department.trim()) {
      setIsError(true);
      setStatusMsg('Register number and department are required.');
      return;
    }

    if (Number.isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
      setIsError(true);
      setStatusMsg('CGPA must be between 0 and 10.');
      return;
    }

    if (Number.isNaN(arrearsNum) || arrearsNum < 0 || !Number.isInteger(arrearsNum)) {
      setIsError(true);
      setStatusMsg('Standing arrears must be a whole number (0 or more).');
      return;
    }

    const payload = {
      userId: user.id,
      registerNo: form.registerNo.trim(),
      department: form.department.trim(),
      cgpa: cgpaNum,
      arrears: arrearsNum,
      skills: form.skills.trim(),
      resumeUrl: form.resumeUrl.trim(),
    };

    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/students/profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setIsError(true);
        setStatusMsg(data?.message || 'Profile save failed. Check inputs.');
        setSaving(false);
        return;
      }

      setIsError(false);
      setStatusMsg('Profile saved to database.');
    } catch {
      setIsError(true);
      setStatusMsg('Cannot reach backend server.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p style={{ padding: '20px', color: '#475569' }}>Loading profile...</p>;
  }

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

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.84rem',
    fontWeight: 600,
    color: '#334155',
    marginBottom: '5px',
  };

  return (
    <div
      style={{
        maxWidth: '560px',
        margin: '24px auto',
        background: 'rgba(255, 255, 255, 0.96)',
        padding: '28px 30px',
        borderRadius: '14px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 10px 28px rgba(15, 23, 42, 0.06)',
      }}
    >
      <h2 style={{ margin: '0 0 4px 0', color: '#0f172a', fontSize: '1.45rem' }}>
        Student Profile
      </h2>
      <p style={{ margin: '0 0 20px 0', color: '#64748b', fontSize: '0.88rem' }}>
        Keep your academic details and skills updated for placement drives.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '14px' }}>
        <div>
          <label style={labelStyle}>Register Number</label>
          <input
            name="registerNo"
            placeholder="e.g., 910122104001"
            value={form.registerNo}
            onChange={handleChange}
            required
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Department</label>
          <input
            name="department"
            placeholder="e.g., CSE, IT, ECE"
            value={form.department}
            onChange={handleChange}
            required
            style={inputStyle}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={labelStyle}>CGPA</label>
            <input
              name="cgpa"
              type="number"
              step="0.01"
              min="0"
              max="10"
              placeholder="e.g., 8.4"
              value={form.cgpa}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Standing Arrears</label>
            <input
              name="arrears"
              type="number"
              min="0"
              step="1"
              placeholder="0"
              value={form.arrears}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Skills</label>
          <input
            name="skills"
            placeholder="e.g., React, Java, Spring Boot, SQL"
            value={form.skills}
            onChange={handleChange}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Resume Link</label>
          <input
            name="resumeUrl"
            placeholder="Google Drive / GitHub / Portfolio URL"
            value={form.resumeUrl}
            onChange={handleChange}
            style={inputStyle}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          style={{
            marginTop: '4px',
            padding: '11px 16px',
            background: saving ? '#93c5fd' : '#2563eb',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '0.95rem',
            fontWeight: 600,
            cursor: saving ? 'not-allowed' : 'pointer',
          }}
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      {statusMsg && (
        <p
          role="status"
          style={{
            marginTop: '14px',
            padding: '10px 12px',
            borderRadius: '8px',
            fontSize: '0.86rem',
            color: isError ? '#dc2626' : '#15803d',
            background: isError ? '#fef2f2' : '#f0fdf4',
            border: `1px solid ${isError ? '#fecaca' : '#bbf7d0'}`,
          }}
        >
          {statusMsg}
        </p>
      )}
    </div>
  );
}