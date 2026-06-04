'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { recruiterAPI, jobsAPI, fetchApiData } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Briefcase, User, Users } from 'lucide-react';

export default function RecruiterDashboardPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const profileQuery = useQuery<any>({
    queryKey: ['recruiter-profile'],
    queryFn: () => fetchApiData(recruiterAPI.getProfile()),
    enabled: isAuthenticated,
  });
  const jobsQuery = useQuery<any[]>({
    queryKey: ['recruiter-my-jobs'],
    queryFn: () => fetchApiData(jobsAPI.getMyJobs()),
    enabled: isAuthenticated,
  });

  if (loading) {
    return <div className="page-shell">Loading recruiter dashboard...</div>;
  }

  if (!isAuthenticated || user?.role !== 'RECRUITER') {
    return (
      <div className="page-shell" style={{ padding: '2rem' }}>
        <h1>Recruiter access required</h1>
        <p>Please <Link href="/login">log in</Link> with a recruiter account.</p>
      </div>
    );
  }

  const profile = profileQuery.data;
  const jobs = jobsQuery.data ?? [];

  return (
    <div className="page-shell" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <div className="glass-card" style={{ flex: '1 1 320px', minWidth: 320, padding: '1.5rem' }}>
          <h1 style={{ marginBottom: '0.75rem' }}>Recruiter Dashboard</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
            Welcome back, {profile?.companyName || 'Recruiter'}.
          </p>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span><User size={18} /> Company profile</span>
              <strong>{profile?.companyName ? 'Loaded' : 'Missing'}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span><Briefcase size={18} /> Active jobs</span>
              <strong>{jobs.filter((j: any) => j.isActive).length}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span><Users size={18} /> Total applicants</span>
              <strong>{jobs.reduce((sum: number, job: any) => sum + (job._count?.applications || 0), 0)}</strong>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ flex: '1 1 320px', minWidth: 320, padding: '1.5rem' }}>
          <h2 style={{ marginBottom: '0.75rem' }}>Quick Links</h2>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <Link href="/recruiter/jobs" className="btn-secondary" style={{ padding: '0.85rem 1rem', borderRadius: '12px', textDecoration: 'none', textAlign: 'center' }}>
              Manage My Jobs
            </Link>
            <Link href="/recruiter/profile" className="btn-secondary" style={{ padding: '0.85rem 1rem', borderRadius: '12px', textDecoration: 'none', textAlign: 'center' }}>
              Edit Company Profile
            </Link>
            <Link href="/jobs" className="btn-secondary" style={{ padding: '0.85rem 1rem', borderRadius: '12px', textDecoration: 'none', textAlign: 'center' }}>
              Browse Public Jobs
            </Link>
          </div>
        </div>
      </div>

      <section style={{ marginTop: '2rem' }}>
        <h2>Recent job listings</h2>
        {jobsQuery.isLoading ? (
          <p>Loading jobs...</p>
        ) : jobsQuery.isError ? (
          <p style={{ color: 'var(--color-danger)' }}>Failed to load jobs.</p>
        ) : jobs.length === 0 ? (
          <p style={{ color: 'var(--color-text-secondary)' }}>
            You have no jobs published yet. <Link href="/recruiter/jobs">Post a job</Link>
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
            {jobs.slice(0, 5).map((job: any) => (
              <div key={job.id} className="glass-card" style={{ padding: '1rem' }}>
                <h3>{job.title}</h3>
                <p style={{ color: 'var(--color-text-secondary)' }}>{job.location} · {job.type.replace('_', ' ')}</p>
                <p style={{ marginTop: '0.5rem' }}>{job._count?.applications || 0} applicants</p>
                <Link href={`/recruiter/jobs/${job.id}`} style={{ color: 'var(--color-accent-primary)', fontSize: '0.9rem' }}>
                  View applicants →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
