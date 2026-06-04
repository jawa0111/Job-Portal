'use client';

import { useState, use } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { MapPin, Building, DollarSign, Calendar, ArrowLeft, Loader2, Send } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

export default function JobDetailPage({ params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = use(paramsPromise);
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  // Fetch job details
  const { data, isLoading, error } = useQuery({
    queryKey: ['job', params.id],
    queryFn: async () => {
      const response = await axios.get(`${API_URL}/jobs/${params.id}`);
      return response.data;
    },
  });

  // Apply mutation
  const applyMutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem('accessToken');
      return axios.post(`${API_URL}/applications`, {
        jobId: params.id,
        coverLetter,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    },
    onSuccess: () => {
      toast.success('Successfully applied to job!');
      setShowApplyModal(false);
      router.push('/candidate/applications');
    },
    onError: (err: any) => {
      console.error(err);
      toast.error(err?.response?.data?.message || 'Failed to apply. You might have already applied to this job.');
    }
  });

  const job = data?.data;

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', color: 'var(--color-text-primary)' }}>
        <Loader2 size={36} className="animate-spin" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--color-danger)' }}>
        <h2>Job details not found or error loading job</h2>
        <Link href="/jobs" className="btn-secondary" style={{ marginTop: '1rem', textDecoration: 'none' }}>
          Back to Jobs
        </Link>
      </div>
    );
  }

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      toast.error('Please log in as a candidate to apply.');
      router.push(`/login?redirect=/jobs/${params.id}`);
      return;
    }
    if (user?.role !== 'CANDIDATE') {
      toast.error('Only candidates can apply to jobs.');
      return;
    }
    setShowApplyModal(true);
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyMutation.mutate();
  };

  return (
    <div style={{
      background: 'var(--gradient-hero)',
      minHeight: 'calc(100vh - 72px)',
      padding: '3rem 1.5rem',
      color: 'var(--color-text-primary)',
    }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Back Link */}
        <Link href="/jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-secondary)', textDecoration: 'none', fontWeight: 600 }}>
          <ArrowLeft size={16} /> Back to Listings
        </Link>

        {/* Job Header */}
        <div className="glass-card" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <span className="badge badge-primary">{job.type.replace('_', ' ')}</span>
                {job.isRemote && <span className="badge badge-success">Remote</span>}
              </div>
              <h1 style={{ fontSize: '2.25rem', fontWeight: 900, marginTop: '0.5rem' }}>{job.title}</h1>
              <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--color-text-secondary)', fontSize: '0.95rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Building size={16} /> {job.recruiter?.companyName}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <MapPin size={16} /> {job.location}
                </span>
                {job.salaryMin && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <DollarSign size={16} /> {job.salaryMin.toLocaleString()} - {job.salaryMax?.toLocaleString()} {job.currency}
                  </span>
                )}
              </div>
            </div>

            <button onClick={handleApplyClick} className="btn-primary" style={{ minWidth: '150px' }}>
              Apply Now
            </button>
          </div>
        </div>

        {/* Job Body */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
          {/* Main Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', flex: 2 }}>
            {/* Description */}
            <div className="glass-card" style={{ padding: '2rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1rem' }}>Job Description</h2>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                {job.description}
              </p>
            </div>

            {/* Requirements */}
            <div className="glass-card" style={{ padding: '2rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1rem' }}>Job Requirements</h2>
              <ul style={{ color: 'var(--color-text-secondary)', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', lineHeight: 1.6 }}>
                {job.requirements.map((req: string, index: number) => (
                  <li key={index}>{req}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Company Details Card */}
          <div style={{ flex: 1 }}>
            <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', position: 'sticky', top: '96px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>About the Company</h3>
              <div>
                <h4 style={{ fontWeight: 700, color: 'var(--color-accent-tertiary)' }}>{job.recruiter?.companyName}</h4>
                {job.recruiter?.companyWebsite && (
                  <a href={job.recruiter.companyWebsite} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', textDecoration: 'none' }}>
                    Visit Website
                  </a>
                )}
              </div>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                {job.recruiter?.companyDescription || 'No company description provided.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(5, 5, 10, 0.75)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '1.5rem',
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', transform: 'scale(1)', transition: 'transform 0.3s' }}>
            <div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Apply to TechCorp</h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>
                Applying for: <strong style={{ color: 'var(--color-text-primary)' }}>{job.title}</strong>
              </p>
            </div>

            <form onSubmit={handleApplySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label htmlFor="coverLetter" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                  Cover Letter (Optional)
                </label>
                <textarea
                  id="coverLetter"
                  rows={6}
                  placeholder="Explain why you are a great fit for this role..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  className="input-field"
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setShowApplyModal(false)} className="btn-secondary" style={{ padding: '0.5rem 1.25rem' }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={applyMutation.isPending} style={{ padding: '0.5rem 1.5rem' }}>
                  {applyMutation.isPending ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Submitting...
                    </>
                  ) : (
                    <>
                      Submit Application <Send size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
