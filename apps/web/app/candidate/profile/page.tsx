'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { candidateAPI, fetchApiData } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import toast from 'react-hot-toast';

export default function CandidateProfilePage() {
  const { user, loading, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { data: profile, isLoading, error } = useQuery<any>({
    queryKey: ['candidate-profile'],
    queryFn: () => fetchApiData(candidateAPI.getProfile()),
    enabled: isAuthenticated,
  });

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [skills, setSkills] = useState('');

  useEffect(() => {
    if (profile) {
      setFirstName(profile.firstName || '');
      setLastName(profile.lastName || '');
      setHeadline(profile.headline || '');
      setBio(profile.bio || '');
      setLocation(profile.location || '');
      setSkills(Array.isArray(profile.skills) ? profile.skills.join(', ') : '');
    }
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: () =>
      candidateAPI.updateProfile({
        firstName,
        lastName,
        headline,
        bio,
        location,
        skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    onSuccess: () => {
      toast.success('Profile updated');
      queryClient.invalidateQueries({ queryKey: ['candidate-profile'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    },
  });

  const resumeMutation = useMutation({
    mutationFn: (file: File) => candidateAPI.uploadResume(file),
    onSuccess: () => {
      toast.success('Resume uploaded');
      queryClient.invalidateQueries({ queryKey: ['candidate-profile'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to upload resume (PDF only)');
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
      <h1>My Profile</h1>
      {isLoading ? (
        <p>Loading profile...</p>
      ) : error ? (
        <p style={{ color: 'var(--color-danger)' }}>Failed to load profile.</p>
      ) : (
        <form
          className="glass-card"
          style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}
          onSubmit={(e) => {
            e.preventDefault();
            updateMutation.mutate();
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>First name</label>
              <input className="input-field" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Last name</label>
              <input className="input-field" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            </div>
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Headline</label>
            <input className="input-field" value={headline} onChange={(e) => setHeadline(e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Bio</label>
            <textarea className="input-field" rows={4} value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Location</label>
            <input className="input-field" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Skills (comma-separated)</label>
            <input className="input-field" value={skills} onChange={(e) => setSkills(e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Resume (PDF)</label>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>
              {profile?.resumeUrl ? (
                <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">View current resume</a>
              ) : (
                'No resume uploaded'
              )}
            </p>
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="input-field"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) resumeMutation.mutate(file);
              }}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={updateMutation.isPending} style={{ alignSelf: 'flex-start' }}>
            Save profile
          </button>
        </form>
      )}
    </div>
  );
}
