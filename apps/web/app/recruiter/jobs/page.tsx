'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { jobsAPI } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function RecruiterJobsPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const { data, isLoading, error } = useQuery({ queryKey: ['recruiter-my-jobs'], queryFn: jobsAPI.getMyJobs, enabled: isAuthenticated });

  if (loading) {
    return <div className="page-shell">Loading jobs...</div>;
  }

  if (!isAuthenticated || user?.role !== 'RECRUITER') {
    return (
      <div className="page-shell">
        <h1>Recruiter access required</h1>
        <p>Please log in with a recruiter account to view your jobs.</p>
      </div>
    );
  }

  const jobs = Array.isArray(data?.data) ? data.data : [];

  return (
    <div className="page-shell" style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1>My Jobs</h1>
          <p style={{ color: 'var(--color-text-secondary)' }}>Manage the jobs you have published and track applications.</p>
        </div>
        <Link href="/recruiter/profile" className="btn-secondary" style={{ padding: '0.85rem 1rem', borderRadius: '12px' }}>
          Company Profile
        </Link>
      </div>

      {isLoading ? (
        <div>Loading your jobs...</div>
      ) : error ? (
        <div style={{ color: 'var(--color-danger)' }}>Failed to load jobs. Make sure your recruiter account is active.</div>
      ) : jobs.length === 0 ? (
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <p>No jobs found. Create a new job listing in the API or recruiter console.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {jobs.map((job: any) => (
            <Link key={job.id} href={`/jobs/${job.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h2>{job.title}</h2>
                    <p style={{ color: 'var(--color-text-secondary)' }}>{job.location} • {job.type.replace('_', ' ')}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>{job._count?.applications || 0} applications</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
