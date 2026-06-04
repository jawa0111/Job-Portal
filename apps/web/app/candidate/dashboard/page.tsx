'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { candidateAPI, applicationAPI, fetchApiData } from '@/lib/api';

export default function CandidateDashboardPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const profileQuery = useQuery<any>({
    queryKey: ['candidate-profile'],
    queryFn: () => fetchApiData(candidateAPI.getProfile()),
    enabled: isAuthenticated,
  });
  const appsQuery = useQuery<any[]>({
    queryKey: ['candidate-applications'],
    queryFn: () => fetchApiData(applicationAPI.getMyApplications()),
    enabled: isAuthenticated,
  });

  if (loading) return <div className="page-shell">Loading...</div>;
  if (!isAuthenticated || user?.role !== 'CANDIDATE') {
    return (
      <div className="page-shell" style={{ padding: '2rem' }}>
        <h1>Candidate access required</h1>
        <p>Please <Link href="/login">sign in</Link> as a candidate to view your dashboard.</p>
      </div>
    );
  }

  const profile = profileQuery.data;
  const apps = appsQuery.data ?? [];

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
        ) : appsQuery.isError ? (
          <p style={{ color: 'var(--color-danger)' }}>Failed to load applications.</p>
        ) : apps.length === 0 ? (
          <p style={{ color: 'var(--color-text-secondary)' }}>
            You have not applied to any jobs yet. <Link href="/jobs">Browse jobs</Link>
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
            {apps.slice(0, 5).map((app: any) => (
              <div key={app.id} className="glass-card" style={{ padding: '1rem' }}>
                <h3>{app.job?.title}</h3>
                <p style={{ color: 'var(--color-text-secondary)' }}>
                  {app.job?.recruiter?.companyName} · {app.job?.location}
                </p>
                <p style={{ marginTop: '0.5rem' }}>Status: <span className="badge badge-primary">{app.status}</span></p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
