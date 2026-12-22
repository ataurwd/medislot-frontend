'use client';

import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Input,
  LoadingSkeleton,
  Pagination,
} from '@/components/common';
import { adminService } from '@/services/admin.service';
import { UserRole } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState('');

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-users', search, roleFilter, page],
    queryFn: () => adminService.getUsers({ search, role: roleFilter, page, limit: 10 }),
    retry: false,
  });

  const roleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: UserRole }) =>
      adminService.updateUserRole(userId, role),
    onSuccess: () => {
      setActionError('');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
    onError: (err) => setActionError(err instanceof Error ? err.message : 'Role update failed'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: 'active' | 'blocked' }) =>
      adminService.updateUserStatus(userId, status),
    onSuccess: () => {
      setActionError('');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err) => setActionError(err instanceof Error ? err.message : 'Status update failed'),
  });

  const users = data?.users || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 10, totalPages: 1 };

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="lavender">Admin</Badge>
        <h1 className="mt-2 text-2xl font-bold text-navy">User Management</h1>
      </div>

      {actionError && <ErrorBanner message={actionError} />}

      <Card className="grid gap-3 p-4 sm:grid-cols-3">
        <Input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as UserRole | '');
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-surface px-3.5 py-2 text-sm text-navy"
        >
          <option value="">All Roles</option>
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
          <option value="admin">Admin</option>
        </select>
      </Card>

      {isLoading ? (
        <LoadingSkeleton className="h-64" />
      ) : isError ? (
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Failed to load users'}
          onRetry={() => refetch()}
        />
      ) : users.length === 0 ? (
        <EmptyState title="No users found" description="Try adjusting your search or role filter." />
      ) : (
        <div className="space-y-4">
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-lavender-soft/60 text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy">{u.name}</p>
                      <p className="text-xs text-muted">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          roleMutation.mutate({ userId: u._id, role: e.target.value as UserRole })
                        }
                        className="rounded-lg border border-slate-200 bg-surface px-2.5 py-1 text-xs font-medium text-navy"
                      >
                        <option value="patient">patient</option>
                        <option value="doctor">doctor</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={u.status === 'active' ? 'mint' : 'danger'}>
                        {u.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant={u.status === 'active' ? 'danger' : 'mint'}
                        isLoading={statusMutation.isPending}
                        onClick={() =>
                          statusMutation.mutate({
                            userId: u._id,
                            status: u.status === 'active' ? 'blocked' : 'active',
                          })
                        }
                      >
                        {u.status === 'active' ? 'Block' : 'Unblock'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
