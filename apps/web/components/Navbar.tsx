'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useState } from 'react';
import {
  Briefcase, LogOut, User, LayoutDashboard, Menu, X,
  ChevronDown, Shield, FileText
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAuthenticated, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const getDashboardLink = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'CANDIDATE': return '/candidate/dashboard';
      case 'RECRUITER': return '/recruiter/dashboard';
      case 'ADMIN': return '/admin/dashboard';
      default: return '/';
    }
  };

  const getUserName = () => {
    if (!user) return '';
    if (user.candidate) return `${user.candidate.firstName} ${user.candidate.lastName}`;
    if (user.recruiter) return `${user.recruiter.firstName} ${user.recruiter.lastName}`;
    return user.email;
  };

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 50,
      background: 'rgba(10, 10, 15, 0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--color-border)',
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '0 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '72px',
      }}>
        {/* Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
          <div style={{
            width: '36px',
            height: '36px',
            background: 'var(--gradient-primary)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Briefcase size={20} color="white" />
          </div>
          <span style={{
            fontSize: '1.25rem',
            fontWeight: 800,
            color: 'var(--color-text-primary)',
          }}>
            Job<span className="gradient-text">Portal</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '2rem',
        }}
          className="desktop-nav"
        >
          <Link href="/jobs" style={{
            color: 'var(--color-text-secondary)',
            textDecoration: 'none',
            fontSize: '0.95rem',
            fontWeight: 500,
            transition: 'color 0.2s',
          }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-text-primary)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-secondary)'}
          >
            Browse Jobs
          </Link>

          {!loading && (
            <>
              {isAuthenticated ? (
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      background: 'var(--color-bg-tertiary)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-lg)',
                      padding: '0.5rem 1rem',
                      color: 'var(--color-text-primary)',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: 'var(--gradient-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: 'white',
                    }}>
                      {getUserName().charAt(0).toUpperCase()}
                    </div>
                    <span style={{ maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {getUserName()}
                    </span>
                    <ChevronDown size={16} style={{
                      transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0)',
                      transition: 'transform 0.2s',
                    }} />
                  </button>

                  {dropdownOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 8px)',
                        right: 0,
                        background: 'var(--color-bg-card)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '0.5rem',
                        minWidth: '200px',
                        boxShadow: 'var(--shadow-elevated)',
                        animation: 'fadeIn 0.15s ease-out',
                      }}
                      onMouseLeave={() => setDropdownOpen(false)}
                    >
                      <div style={{
                        padding: '0.5rem 0.75rem',
                        borderBottom: '1px solid var(--color-border)',
                        marginBottom: '0.25rem',
                      }}>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {user?.role}
                        </p>
                        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                          {user?.email}
                        </p>
                      </div>

                      <Link href={getDashboardLink()} onClick={() => setDropdownOpen(false)} style={dropdownItemStyle}>
                        <LayoutDashboard size={16} /> Dashboard
                      </Link>

                      {user?.role === 'CANDIDATE' && (
                        <>
                          <Link href="/candidate/profile" onClick={() => setDropdownOpen(false)} style={dropdownItemStyle}>
                            <User size={16} /> My Profile
                          </Link>
                          <Link href="/candidate/applications" onClick={() => setDropdownOpen(false)} style={dropdownItemStyle}>
                            <FileText size={16} /> Applications
                          </Link>
                        </>
                      )}

                      {user?.role === 'RECRUITER' && (
                        <>
                          <Link href="/recruiter/jobs" onClick={() => setDropdownOpen(false)} style={dropdownItemStyle}>
                            <Briefcase size={16} /> My Jobs
                          </Link>
                          <Link href="/recruiter/profile" onClick={() => setDropdownOpen(false)} style={dropdownItemStyle}>
                            <User size={16} /> Company Profile
                          </Link>
                        </>
                      )}

                      {user?.role === 'ADMIN' && (
                        <Link href="/admin/dashboard" onClick={() => setDropdownOpen(false)} style={dropdownItemStyle}>
                          <Shield size={16} /> Admin Panel
                        </Link>
                      )}

                      <button
                        onClick={() => { logout(); setDropdownOpen(false); }}
                        style={{
                          ...dropdownItemStyle,
                          width: '100%',
                          background: 'none',
                          border: 'none',
                          fontFamily: 'var(--font-sans)',
                          color: '#f87171',
                          cursor: 'pointer',
                          marginTop: '0.25rem',
                          borderTop: '1px solid var(--color-border)',
                          paddingTop: '0.5rem',
                        }}
                      >
                        <LogOut size={16} /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <Link href="/login" className="btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
                    Sign In
                  </Link>
                  <Link href="/register" className="btn-primary btn-sm" style={{ textDecoration: 'none' }}>
                    Get Started
                  </Link>
                </div>
              )}
            </>
          )}

          {/* Mobile Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              color: 'var(--color-text-primary)',
              cursor: 'pointer',
            }}
            className="mobile-toggle"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div style={{
          padding: '1rem 1.5rem 1.5rem',
          borderTop: '1px solid var(--color-border)',
          background: 'var(--color-bg-primary)',
        }}
          className="mobile-menu"
        >
          <Link href="/jobs" onClick={() => setMobileOpen(false)} style={mobileItemStyle}>Browse Jobs</Link>
          {isAuthenticated ? (
            <>
              <Link href={getDashboardLink()} onClick={() => setMobileOpen(false)} style={mobileItemStyle}>Dashboard</Link>
              <button onClick={() => { logout(); setMobileOpen(false); }} style={{ ...mobileItemStyle, background: 'none', border: 'none', fontFamily: 'var(--font-sans)', cursor: 'pointer', width: '100%', textAlign: 'left', color: '#f87171' }}>Sign Out</button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setMobileOpen(false)} style={mobileItemStyle}>Sign In</Link>
              <Link href="/register" onClick={() => setMobileOpen(false)} className="btn-primary" style={{ textDecoration: 'none', display: 'block', textAlign: 'center', marginTop: '0.5rem' }}>Get Started</Link>
            </>
          )}
        </div>
      )}

      <style jsx global>{`
        @media (max-width: 768px) {
          .desktop-nav > a:first-child { display: none; }
          .mobile-toggle { display: block !important; }
        }
        @media (min-width: 769px) {
          .mobile-menu { display: none !important; }
        }
      `}</style>
    </nav>
  );
}

const dropdownItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  padding: '0.5rem 0.75rem',
  borderRadius: '8px',
  color: 'var(--color-text-secondary)',
  textDecoration: 'none',
  fontSize: '0.9rem',
  transition: 'all 0.15s',
  cursor: 'pointer',
};

const mobileItemStyle: React.CSSProperties = {
  display: 'block',
  padding: '0.75rem 0',
  color: 'var(--color-text-secondary)',
  textDecoration: 'none',
  fontSize: '1rem',
  borderBottom: '1px solid var(--color-border)',
};
