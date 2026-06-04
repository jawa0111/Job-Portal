'use client';

import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminAPI, fetchApiData } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import toast from 'react-hot-toast';

export default function AdminDashboardPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const statsQuery = useQuery<any>({
    queryKey: ['admin-stats'],
    queryFn: () => fetchApiData(adminAPI.getStats()),
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const usersQuery = useQuery<any[]>({
    queryKey: ['admin-users'],
    queryFn: () => fetchApiData(adminAPI.getUsers({ limit: 20 })),
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => adminAPI.toggleUserStatus(id),
    onSuccess: () => {
      toast.success('User status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Action failed');
    },
  });

  if (loading) return <div className="page-shell">Loading...</div>;
  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return (
      <div className="page-shell" style={{ padding: '2rem' }}>
        <h1>Admin access required</h1>
        <p>Please <Link href="/login">sign in</Link> with an admin account.</p>
      </div>
    );
  }

  const stats = statsQuery.data as {
    totalUsers?: number;
    totalJobs?: number;
    activeJobs?: number;
    totalApplications?: number;
  } | undefined;
  const users = (usersQuery.data ?? []) as any[];

  return (
    <div className="page-shell" style={{ padding: '2rem' }}>
      <h1>Admin Dashboard</h1>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>Platform overview and user management.</p>

      {statsQuery.isLoading ? (
        <p>Loading stats...</p>
      ) : stats ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <div className="glass-card" style={{ padding: '1rem', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.75rem', color: 'var(--color-accent-primary)' }}>{stats.totalUsers}</h3>
            <p style={{ color: 'var(--color-text-secondary)' }}>Users</p>
          </div>
          <div className="glass-card" style={{ padding: '1rem', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.75rem', color: 'var(--color-accent-primary)' }}>{stats.totalJobs}</h3>
            <p style={{ color: 'var(--color-text-secondary)' }}>Jobs</p>
          </div>
          <div className="glass-card" style={{ padding: '1rem', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.75rem', color: 'var(--color-accent-primary)' }}>{stats.activeJobs}</h3>
            <p style={{ color: 'var(--color-text-secondary)' }}>Active jobs</p>
          </div>
          <div className="glass-card" style={{ padding: '1rem', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.75rem', color: 'var(--color-accent-primary)' }}>{stats.totalApplications}</h3>
            <p style={{ color: 'var(--color-text-secondary)' }}>Applications</p>
          </div>
        </div>
      ) : null}

      <h2>Users</h2>
      {usersQuery.isLoading ? (
        <p>Loading users...</p>
      ) : usersQuery.isError ? (
        <p style={{ color: 'var(--color-danger)' }}>Failed to load users.</p>
      ) : (
        <div style={{ display: 'grid', gap: '0.75rem', marginTop: '1rem' }}>
          {users.map((u: any) => (
            <div key={u.id} className="glass-card" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <strong>{u.email}</strong>
                <span className="badge badge-primary" style={{ marginLeft: '0.5rem' }}>{u.role}</span>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
                  {u.isActive ? 'Active' : 'Deactivated'}
                </p>
              </div>
              {u.role !== 'ADMIN' && (
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  disabled={toggleMutation.isPending}
                  onClick={() => toggleMutation.mutate(u.id)}
                >
                  {u.isActive ? 'Deactivate' : 'Activate'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
