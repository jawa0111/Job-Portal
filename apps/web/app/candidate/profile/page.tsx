'use client';

import { useQuery } from '@tanstack/react-query';
import { candidateAPI } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function CandidateProfilePage() {
  const { user, loading, isAuthenticated } = useAuth();
  const { data, isLoading, error } = useQuery({ queryKey: ['candidate-profile'], queryFn: candidateAPI.getProfile, enabled: isAuthenticated });

  if (loading) return <div className="page-shell">Loading...</div>;
  if (!isAuthenticated || user?.role !== 'CANDIDATE') {
    return (
      <div className="page-shell">
        <h1>Candidate access required</h1>
        <p>Please sign in as a candidate to view your profile.</p>
      </div>
    );
  }

  const profile = data?.data;

  return (
    <div className="page-shell" style={{ padding: '2rem' }}>
      <h1>My Profile</h1>
      {isLoading ? (
        <p>Loading profile...</p>
      ) : error ? (
        <p style={{ color: 'var(--color-danger)' }}>Failed to load profile.</p>
      ) : (
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h2>{profile?.firstName} {profile?.lastName}</h2>
          <p style={{ color: 'var(--color-text-secondary)' }}>{profile?.headline}</p>
          <p style={{ marginTop: '0.5rem' }}>{profile?.location}</p>
          <p style={{ marginTop: '0.5rem' }}>{profile?.resumeUrl ? <a href={profile.resumeUrl}>View Resume</a> : 'No resume uploaded'}</p>
        </div>
      )}
    </div>
  );
}
