'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { candidateAPI, applicationAPI } from '@/lib/api';

export default function CandidateDashboardPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const profileQuery = useQuery({ queryKey: ['candidate-profile'], queryFn: candidateAPI.getProfile, enabled: isAuthenticated });
  const appsQuery = useQuery({ queryKey: ['candidate-applications'], queryFn: applicationAPI.getMyApplications, enabled: isAuthenticated });

  if (loading) return <div className="page-shell">Loading...</div>;
  if (!isAuthenticated || user?.role !== 'CANDIDATE') {
    return (
      <div className="page-shell">
        <h1>Candidate access required</h1>
        <p>Please sign in as a candidate to view your dashboard.</p>
      </div>
    );
  }

  const profile = profileQuery.data?.data;
  const apps = Array.isArray(appsQuery.data?.data) ? appsQuery.data.data : [];

  return (
    <div className="page-shell" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 320px', minWidth: 320 }}>
          <h1>Welcome, {profile?.firstName || 'Candidate'}</h1>
          <p style={{ color: 'var(--color-text-secondary)' }}>Manage your profile, applications and saved jobs.</p>
        </div>
        <div style={{ flex: '0 0 220px', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <Link href="/candidate/profile" className="btn-secondary">My Profile</Link>
          <Link href="/candidate/applications" className="btn-primary">My Applications</Link>
        </div>
      </div>

      <section style={{ marginTop: '1.5rem' }}>
        <h2>Recent applications</h2>
        {appsQuery.isLoading ? (
          <p>Loading applications...</p>
        ) : apps.length === 0 ? (
          <p style={{ color: 'var(--color-text-secondary)' }}>You have not applied to any jobs yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
            {apps.slice(0,5).map((app: any) => (
              <div key={app.id} className="glass-card" style={{ padding: '1rem' }}>
                <h3>{app.jobTitle || app.job?.title}</h3>
                <p style={{ color: 'var(--color-text-secondary)' }}>{app.job?.location}</p>
                <p style={{ marginTop: '0.5rem' }}>Status: {app.status}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
