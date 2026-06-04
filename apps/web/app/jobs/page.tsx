'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import Link from 'next/link';
import { Search, MapPin, Briefcase, DollarSign, Home as HomeIcon, CheckCircle2, ChevronRight, Building } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

export default function JobsPage() {
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [isRemote, setIsRemote] = useState<boolean | null>(null);

  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [debouncedLocation, setDebouncedLocation] = useState('');

  // Debouncing search inputs
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedLocation(location);
    }, 400);
    return () => clearTimeout(handler);
  }, [location]);

  // React Query query to fetch jobs
  const { data, isLoading, error } = useQuery({
    queryKey: ['jobs', debouncedSearch, debouncedLocation, type, isRemote],
    queryFn: async () => {
      const params: any = {
        page: 1,
        limit: 20,
      };
      if (debouncedSearch) params.search = debouncedSearch;
      if (debouncedLocation) params.location = debouncedLocation;
      if (type) params.type = type;
      if (isRemote !== null) params.remote = isRemote.toString();

      const response = await axios.get(`${API_URL}/jobs`, { params });
      return response.data;
    },
  });

  const jobs = data?.data || [];

  return (
    <div style={{
      background: 'var(--gradient-hero)',
      minHeight: 'calc(100vh - 72px)',
      padding: '3rem 1.5rem',
      color: 'var(--color-text-primary)',
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.02em' }}>
            Find Your Next <span className="gradient-text">Opportunity</span>
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
            Explore vacancies at top companies looking for elite talent.
          </p>
        </div>

        {/* Filter bar */}
        <div className="glass-card" style={{
          padding: '1.5rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          alignItems: 'center',
        }}>
          {/* Keyword search */}
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)',
            }} />
            <input
              type="text"
              placeholder="Job title, company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>

          {/* Location search */}
          <div style={{ position: 'relative' }}>
            <MapPin size={18} style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)',
            }} />
            <input
              type="text"
              placeholder="City or remote..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>

          {/* Job Type select */}
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="input-field"
            style={{ appearance: 'auto', background: 'var(--color-bg-secondary)' }}
          >
            <option value="">All Job Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="INTERNSHIP">Internship</option>
            <option value="CONTRACT">Contract</option>
            <option value="FREELANCE">Freelance</option>
          </select>

          {/* Remote Toggle */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setIsRemote(isRemote === true ? null : true)}
              style={{
                flex: 1,
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                background: isRemote === true ? 'var(--gradient-primary)' : 'var(--color-bg-secondary)',
                color: isRemote === true ? 'white' : 'var(--color-text-secondary)',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.85rem',
                transition: 'all 0.2s',
              }}
            >
              Remote Only
            </button>
          </div>
        </div>

        {/* Content list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {isLoading ? (
            // Skeleton loadings
            [1, 2, 3].map((n) => (
              <div key={n} className="skeleton" style={{ height: '140px', width: '100%' }} />
            ))
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-danger)' }}>
              Error fetching jobs. Please verify the API backend is running.
            </div>
          ) : jobs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-secondary)' }} className="glass-card">
              No jobs match your criteria. Try adjusting your filters.
            </div>
          ) : (
            jobs.map((job: any) => (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div className="glass-card" style={{
                  padding: '1.75rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1.5rem',
                  flexWrap: 'wrap',
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <span className="badge badge-primary">{job.type.replace('_', ' ')}</span>
                      {job.isRemote && <span className="badge badge-success">Remote</span>}
                    </div>

                    <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: '0.25rem' }}>{job.title}</h3>

                    <div style={{ display: 'flex', gap: '1.25rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem', flexWrap: 'wrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Building size={16} /> {job.recruiter?.companyName || 'Unknown Company'}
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

                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'var(--color-bg-tertiary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-text-secondary)',
                    transition: 'all 0.2s',
                  }}>
                    <ChevronRight size={20} />
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
