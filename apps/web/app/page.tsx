'use client';

import Link from 'next/link';
import { Briefcase, Users, Building, ShieldCheck, ArrowRight, Star } from 'lucide-react';

export default function Home() {
  return (
    <div style={{
      background: 'var(--gradient-hero)',
      minHeight: 'calc(100vh - 72px)',
      display: 'flex',
      flexDirection: 'column',
      color: 'var(--color-text-primary)',
      paddingBottom: '4rem',
    }}>
      {/* Hero Section */}
      <section style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '6rem 1.5rem 4rem',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.5rem',
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'var(--color-accent-tint)',
          border: '1px solid var(--color-accent-tint-border)',
          padding: '0.5rem 1rem',
          borderRadius: 'var(--radius-full)',
          fontSize: '0.85rem',
          color: 'var(--color-accent-primary)',
          fontWeight: 600,
        }}>
          <Star size={14} fill="var(--color-accent-tertiary)" /> Discover your dream engineering role
        </div>
        
        <h1 style={{
          fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
          fontWeight: 900,
          lineHeight: 1.1,
          maxWidth: '900px',
          letterSpacing: '-0.02em',
        }}>
          Elevate Your Career with <br />
          <span className="gradient-text">JobPortal</span>
        </h1>

        <p style={{
          fontSize: '1.2rem',
          color: 'var(--color-text-secondary)',
          maxWidth: '640px',
          lineHeight: 1.6,
        }}>
          Connect with top-tier technology companies in Germany and Europe. Build profiles, showcase your expertise, and land premium roles.
        </p>

        <div style={{
          display: 'flex',
          gap: '1rem',
          marginTop: '1rem',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}>
          <Link href="/jobs" className="btn-primary" style={{ textDecoration: 'none' }}>
            Explore Jobs <ArrowRight size={18} />
          </Link>
          <Link href="/register" className="btn-secondary" style={{ textDecoration: 'none' }}>
            Register as Candidate
          </Link>
        </div>
      </section>

      {/* Stats Section */}
      <section style={{
        maxWidth: '1280px',
        margin: '0 auto',
        width: '100%',
        padding: '2rem 1.5rem',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '1.5rem',
      }}>
        <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-accent-primary)' }}>1,200+</h3>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.5rem', fontWeight: 500 }}>Active Tech Jobs</p>
        </div>
        <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-accent-primary)' }}>450+</h3>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.5rem', fontWeight: 500 }}>German Enterprise Recruiters</p>
        </div>
        <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-accent-primary)' }}>98%</h3>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.5rem', fontWeight: 500 }}>Successful Match Rate</p>
        </div>
      </section>

      {/* Main Features */}
      <section style={{
        maxWidth: '1280px',
        margin: '5rem auto 0',
        padding: '0 1.5rem',
        width: '100%',
      }}>
        <h2 style={{
          fontSize: '2rem',
          fontWeight: 800,
          textAlign: 'center',
          marginBottom: '3rem',
        }}>
          Why Professionals Choose <span className="gradient-text">JobPortal</span>
        </h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2rem',
        }}>
          {/* Feature 1 */}
          <div className="glass-card" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: 'var(--color-accent-tint)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-accent-primary)',
            }}>
              <Users size={24} />
            </div>
            <h4 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Candidate Profiles</h4>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
              Display your skills, work history, and education. Upload your resume to easily apply for high-paying roles in just one click.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="glass-card" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: 'var(--color-bg-tertiary)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-accent-secondary)',
            }}>
              <Building size={24} />
            </div>
            <h4 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Recruiter Tools</h4>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
              Publish job listings, manage applications, and easily move applicants through our sleek recruiting pipeline dashboard.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="glass-card" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: 'rgba(16, 185, 129, 0.1)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-success)',
            }}>
              <ShieldCheck size={24} />
            </div>
            <h4 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Role-Based Access (RBAC)</h4>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
              Secured portal with separate dashboards for Candidates, Recruiters, and Platform Admins to protect user data and ensure integrity.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
