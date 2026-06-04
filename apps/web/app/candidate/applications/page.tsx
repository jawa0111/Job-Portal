'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { applicationAPI, fetchApiData } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import toast from 'react-hot-toast';

export default function CandidateApplicationsPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { data: apps = [], isLoading, error } = useQuery<any[]>({
    queryKey: ['candidate-applications'],
    queryFn: () => fetchApiData(applicationAPI.getMyApplications()),
    enabled: isAuthenticated,
  });

  const withdrawMutation = useMutation({
    mutationFn: (id: string) => applicationAPI.withdraw(id),
    onSuccess: () => {
      toast.success('Application withdrawn');
      queryClient.invalidateQueries({ queryKey: ['candidate-applications'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to withdraw');
    },
  });

  if (loading) return <div className="page-shell">Loading...</div>;
  if (!isAuthenticated || user?.role !== 'CANDIDATE') {
    return (
      <div className="page-shell" style={{ padding: '2rem' }}>
        <h1>Candidate access required</h1>
        <p>Please <Link href="/login">sign in</Link> as a candidate.</p>
      </div>
    );
  }

  return (
    <div className="page-shell" style={{ padding: '2rem' }}>
      <h1>My Applications</h1>
      {isLoading ? (
        <p>Loading applications...</p>
      ) : error ? (
        <p style={{ color: 'var(--color-danger)' }}>Failed to load applications. Is the API running?</p>
      ) : apps.length === 0 ? (
        <p style={{ color: 'var(--color-text-secondary)' }}>
          No applications found. <Link href="/jobs">Browse jobs</Link>
        </p>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
          {apps.map((app: any) => (
            <div key={app.id} className="glass-card" style={{ padding: '1rem' }}>
              <h3>{app.job?.title}</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                {app.job?.recruiter?.companyName} · {app.job?.location}
              </p>
              <p style={{ marginTop: '0.5rem' }}>Status: <span className="badge badge-primary">{app.status}</span></p>
              {app.status !== 'WITHDRAWN' && app.status !== 'REJECTED' && (
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  style={{ marginTop: '0.75rem' }}
                  disabled={withdrawMutation.isPending}
                  onClick={() => withdrawMutation.mutate(app.id)}
                >
                  Withdraw
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
