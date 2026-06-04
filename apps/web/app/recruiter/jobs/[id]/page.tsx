'use client';

import { use } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { jobsAPI, applicationAPI, fetchApiData } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import toast from 'react-hot-toast';

const STATUSES = ['REVIEWING', 'SHORTLISTED', 'ACCEPTED', 'REJECTED'] as const;

export default function RecruiterJobApplicantsPage({ params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = use(paramsPromise);
  const { user, loading, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: applicants = [], isLoading, error } = useQuery<any[]>({
    queryKey: ['job-applicants', params.id],
    queryFn: () => fetchApiData(jobsAPI.getApplicants(params.id)),
    enabled: isAuthenticated,
  });

  const statusMutation = useMutation({
    mutationFn: ({ appId, status }: { appId: string; status: string }) =>
      applicationAPI.updateStatus(appId, status),
    onSuccess: () => {
      toast.success('Status updated');
      queryClient.invalidateQueries({ queryKey: ['job-applicants', params.id] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to update status');
    },
  });

  if (loading) return <div className="page-shell">Loading...</div>;
  if (!isAuthenticated || user?.role !== 'RECRUITER') {
    return (
      <div className="page-shell" style={{ padding: '2rem' }}>
        <h1>Recruiter access required</h1>
        <Link href="/login">Sign in</Link>
      </div>
    );
  }

  return (
    <div className="page-shell" style={{ padding: '2rem' }}>
      <Link href="/recruiter/jobs" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>
        ← Back to My Jobs
      </Link>
      <h1 style={{ marginTop: '1rem' }}>Applicants</h1>
      {isLoading ? (
        <p>Loading applicants...</p>
      ) : error ? (
        <p style={{ color: 'var(--color-danger)' }}>Failed to load applicants.</p>
      ) : applicants.length === 0 ? (
        <p style={{ color: 'var(--color-text-secondary)' }}>No applications yet.</p>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
          {applicants.map((app: any) => (
            <div key={app.id} className="glass-card" style={{ padding: '1rem' }}>
              <h3>{app.candidate?.firstName} {app.candidate?.lastName}</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>{app.candidate?.headline}</p>
              <p style={{ fontSize: '0.9rem' }}>{app.candidate?.user?.email}</p>
              {app.candidate?.resumeUrl && (
                <p style={{ marginTop: '0.5rem' }}>
                  <a href={app.candidate.resumeUrl} target="_blank" rel="noopener noreferrer">View resume</a>
                </p>
              )}
              <p style={{ marginTop: '0.5rem' }}>Current status: <span className="badge badge-primary">{app.status}</span></p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                {STATUSES.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className="btn-secondary btn-sm"
                    disabled={statusMutation.isPending || app.status === status}
                    onClick={() => statusMutation.mutate({ appId: app.id, status })}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
