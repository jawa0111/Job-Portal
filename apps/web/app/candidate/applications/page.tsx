'use client';

import { useQuery } from '@tanstack/react-query';
import { candidateAPI, applicationAPI } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function CandidateApplicationsPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const { data, isLoading, error } = useQuery({ queryKey: ['candidate-applications'], queryFn: applicationAPI.getMyApplications, enabled: isAuthenticated });

  if (loading) return <div className="page-shell">Loading...</div>;
  if (!isAuthenticated || user?.role !== 'CANDIDATE') {
    return (
      <div className="page-shell">
        <h1>Candidate access required</h1>
        <p>Please sign in as a candidate to view your applications.</p>
      </div>
    );
  }

  const apps = Array.isArray(data?.data) ? data.data : [];

  return (
    <div className="page-shell" style={{ padding: '2rem' }}>
      <h1>My Applications</h1>
      {isLoading ? (
        <p>Loading applications...</p>
      ) : apps.length === 0 ? (
        <p style={{ color: 'var(--color-text-secondary)' }}>No applications found.</p>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
          {apps.map((app: any) => (
            <div key={app.id} className="glass-card" style={{ padding: '1rem' }}>
              <h3>{app.job?.title}</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>{app.job?.location}</p>
              <p>Status: {app.status}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
