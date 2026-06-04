'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { jobsAPI, fetchApiData } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import toast from 'react-hot-toast';

const JOB_TYPES = ['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT', 'FREELANCE'] as const;

export default function RecruiterJobsPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState<string>('FULL_TIME');
  const [isRemote, setIsRemote] = useState(false);
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');

  const { data: jobs = [], isLoading, error } = useQuery<any[]>({
    queryKey: ['recruiter-my-jobs'],
    queryFn: () => fetchApiData(jobsAPI.getMyJobs()),
    enabled: isAuthenticated,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      jobsAPI.create({
        title,
        description,
        requirements: requirements.split('\n').map((r) => r.trim()).filter(Boolean),
        location,
        type,
        isRemote,
        salaryMin: salaryMin ? parseInt(salaryMin, 10) : undefined,
        salaryMax: salaryMax ? parseInt(salaryMax, 10) : undefined,
        currency: 'EUR',
      }),
    onSuccess: () => {
      toast.success('Job posted');
      setShowForm(false);
      setTitle('');
      setDescription('');
      setRequirements('');
      setLocation('');
      queryClient.invalidateQueries({ queryKey: ['recruiter-my-jobs'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to create job');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => jobsAPI.delete(id),
    onSuccess: () => {
      toast.success('Job deleted');
      queryClient.invalidateQueries({ queryKey: ['recruiter-my-jobs'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to delete job');
    },
  });

  if (loading) {
    return <div className="page-shell">Loading jobs...</div>;
  }

  if (!isAuthenticated || user?.role !== 'RECRUITER') {
    return (
      <div className="page-shell" style={{ padding: '2rem' }}>
        <h1>Recruiter access required</h1>
        <p>Please <Link href="/login">log in</Link> with a recruiter account.</p>
      </div>
    );
  }

  return (
    <div className="page-shell" style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1>My Jobs</h1>
          <p style={{ color: 'var(--color-text-secondary)' }}>Manage listings and review applicants.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href="/recruiter/profile" className="btn-secondary">Company Profile</Link>
          <button type="button" className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : 'Post new job'}
          </button>
        </div>
      </div>

      {showForm && (
        <form
          className="glass-card"
          style={{ padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
        >
          <h2>Post a new job</h2>
          <input className="input-field" placeholder="Job title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <textarea className="input-field" rows={4} placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} required />
          <textarea className="input-field" rows={3} placeholder="Requirements (one per line)" value={requirements} onChange={(e) => setRequirements(e.target.value)} />
          <input className="input-field" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} required />
          <select className="input-field" value={type} onChange={(e) => setType(e.target.value)}>
            {JOB_TYPES.map((t) => (
              <option key={t} value={t}>{t.replace('_', ' ')}</option>
            ))}
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input type="checkbox" checked={isRemote} onChange={(e) => setIsRemote(e.target.checked)} />
            Remote position
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <input className="input-field" type="number" placeholder="Min salary" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} />
            <input className="input-field" type="number" placeholder="Max salary" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} />
          </div>
          <button type="submit" className="btn-primary" disabled={createMutation.isPending} style={{ alignSelf: 'flex-start' }}>
            Publish job
          </button>
        </form>
      )}

      {isLoading ? (
        <div>Loading your jobs...</div>
      ) : error ? (
        <div style={{ color: 'var(--color-danger)' }}>Failed to load jobs. Make sure the API is running.</div>
      ) : jobs.length === 0 ? (
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <p>No jobs yet. Click &quot;Post new job&quot; to create your first listing.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {jobs.map((job: any) => (
            <div key={job.id} className="glass-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2>{job.title}</h2>
                  <p style={{ color: 'var(--color-text-secondary)' }}>{job.location} · {job.type.replace('_', ' ')}</p>
                  <p style={{ marginTop: '0.5rem' }}>{job._count?.applications || 0} applications</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                  <Link href={`/recruiter/jobs/${job.id}`} className="btn-secondary btn-sm">Applicants</Link>
                  <Link href={`/jobs/${job.id}`} className="btn-secondary btn-sm">View public</Link>
                  <button
                    type="button"
                    className="btn-danger btn-sm"
                    onClick={() => {
                      if (confirm('Delete this job?')) deleteMutation.mutate(job.id);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
