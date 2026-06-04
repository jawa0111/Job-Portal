'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { recruiterAPI, fetchApiData } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import toast from 'react-hot-toast';

export default function RecruiterProfilePage() {
  const { user, loading, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { data: profile, isLoading, error } = useQuery<any>({
    queryKey: ['recruiter-profile'],
    queryFn: () => fetchApiData(recruiterAPI.getProfile()),
    enabled: isAuthenticated,
  });

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    if (profile) {
      setFirstName(profile.firstName || '');
      setLastName(profile.lastName || '');
      setCompanyName(profile.companyName || '');
      setCompanyDescription(profile.companyDescription || '');
      setCompanyWebsite(profile.companyWebsite || '');
      setLocation(profile.location || '');
    }
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: () =>
      recruiterAPI.updateProfile({
        firstName,
        lastName,
        companyName,
        companyDescription,
        companyWebsite: companyWebsite || undefined,
        location,
      }),
    onSuccess: () => {
      toast.success('Company profile updated');
      queryClient.invalidateQueries({ queryKey: ['recruiter-profile'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    },
  });

  if (loading) {
    return <div className="page-shell">Loading company profile...</div>;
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
      <h1>Company Profile</h1>
      <p style={{ color: 'var(--color-text-secondary)' }}>Update your company information visible to candidates.</p>

      {isLoading ? (
        <p>Loading...</p>
      ) : error ? (
        <p style={{ color: 'var(--color-danger)' }}>Unable to load company profile.</p>
      ) : (
        <form
          className="glass-card"
          style={{ padding: '1.5rem', marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}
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
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Company name</label>
            <input className="input-field" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Description</label>
            <textarea className="input-field" rows={4} value={companyDescription} onChange={(e) => setCompanyDescription(e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Website</label>
            <input className="input-field" type="url" value={companyWebsite} onChange={(e) => setCompanyWebsite(e.target.value)} placeholder="https://..." />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Location</label>
            <input className="input-field" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Account email: {profile?.user?.email}</p>
          <button type="submit" className="btn-primary" disabled={updateMutation.isPending} style={{ alignSelf: 'flex-start' }}>
            Save changes
          </button>
        </form>
      )}
    </div>
  );
}
