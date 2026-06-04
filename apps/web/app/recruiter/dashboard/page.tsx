'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { recruiterAPI, jobsAPI } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Briefcase, User, Users } from 'lucide-react';

export default function RecruiterDashboardPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const profileQuery = useQuery({ queryKey: ['recruiter-profile'], queryFn: recruiterAPI.getProfile, enabled: isAuthenticated });
  const jobsQuery = useQuery({ queryKey: ['recruiter-my-jobs'], queryFn: jobsAPI.getMyJobs, enabled: isAuthenticated });

  if (loading) {
    return <div className="page-shell">Loading recruiter dashboard...</div>;
  }

  if (!isAuthenticated || user?.role !== 'RECRUITER') {
    return (
      <div className="page-shell">
        <h1>Recruiter access required</h1>
        <p>Please log in with a recruiter account to view this dashboard.</p>
      </div>
    );
  }

  const profile = profileQuery.data?.data;
  const jobs = Array.isArray(jobsQuery.data?.data) ? jobsQuery.data.data : [];

  return (
    <div className="page-shell" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 320px', minWidth: 320, padding: '1.5rem', borderRadius: '24px', background: 'var(--color-bg-secondary)' }}>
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
              <strong>{jobs.length}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span><Users size={18} /> Total applicants</span>
              <strong>{jobs.reduce((sum, job: any) => sum + (job._count?.applications || 0), 0)}</strong>
            </div>
          </div>
        </div>

        <div style={{ flex: '1 1 320px', minWidth: 320, padding: '1.5rem', borderRadius: '24px', background: 'var(--color-bg-secondary)' }}>
          <h2 style={{ marginBottom: '0.75rem' }}>Quick Links</h2>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <Link href="/recruiter/jobs" className="btn-secondary" style={{ padding: '0.85rem 1rem', borderRadius: '12px' }}>
              Manage My Jobs
            </Link>
            <Link href="/recruiter/profile" className="btn-secondary" style={{ padding: '0.85rem 1rem', borderRadius: '12px' }}>
              Edit Company Profile
            </Link>
            <Link href="/jobs" className="btn-secondary" style={{ padding: '0.85rem 1rem', borderRadius: '12px' }}>
              Browse Public Jobs
            </Link>
          </div>
        </div>
      </div>

      <section style={{ marginTop: '2rem' }}>
        <h2>Recent job listings</h2>
        {!jobsQuery.isLoading && jobs.length === 0 ? (
          <p style={{ color: 'var(--color-text-secondary)' }}>You have no jobs published yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
            {jobs.slice(0, 5).map((job: any) => (
              <div key={job.id} className="glass-card" style={{ padding: '1rem' }}>
                <h3>{job.title}</h3>
                <p style={{ color: 'var(--color-text-secondary)' }}>{job.location} • {job.type.replace('_', ' ')}</p>
                <p style={{ marginTop: '0.5rem' }}>{job._count?.applications || 0} applicants</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
