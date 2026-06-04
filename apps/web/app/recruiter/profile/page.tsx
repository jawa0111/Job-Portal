'use client';

import { useQuery } from '@tanstack/react-query';
import { recruiterAPI } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function RecruiterProfilePage() {
  const { user, loading, isAuthenticated } = useAuth();
  const { data, isLoading, error } = useQuery({ queryKey: ['recruiter-profile'], queryFn: recruiterAPI.getProfile, enabled: isAuthenticated });

  if (loading) {
    return <div className="page-shell">Loading company profile...</div>;
  }

  if (!isAuthenticated || user?.role !== 'RECRUITER') {
    return (
      <div className="page-shell">
        <h1>Recruiter access required</h1>
        <p>Please log in with a recruiter account to view company profile details.</p>
      </div>
    );
  }

  const profile = data?.data;

  return (
    <div className="page-shell" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1>Company Profile</h1>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Edit and review your recruiter profile information.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div>Loading company details...</div>
      ) : error ? (
        <div style={{ color: 'var(--color-danger)' }}>Unable to load company profile.</div>
      ) : (
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <h2>{profile?.companyName || 'Company name not set'}</h2>
              <p style={{ color: 'var(--color-text-secondary)' }}>{profile?.companyDescription || 'No description provided.'}</p>
            </div>
            <div>
              <p><strong>Website:</strong> {profile?.companyWebsite || 'Not set'}</p>
              <p><strong>Location:</strong> {profile?.location || 'Not set'}</p>
              <p><strong>Email:</strong> {profile?.user?.email || 'Not available'}</p>
              <p><strong>Jobs posted:</strong> {profile?.jobs?.length ?? 0}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
