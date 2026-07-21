import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  EmptyState,
  SimpleTooltip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
} from '@learnverse/ui';
import type { AdminUserListItem } from '@learnverse/types';
import { Ban, CheckCircle2, Eye, Users } from 'lucide-react';

function formatShortDate(value: string | null | undefined): string {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

function roleLabel(role: string): string {
  return role.replaceAll('_', ' ');
}

function initials(name: string, email: string): string {
  const source = name.trim() || email;
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export interface UsersTableProps {
  users: AdminUserListItem[];
  currentUserId?: string;
  onViewProfile: (user: AdminUserListItem) => void;
  onToggleStatus: (user: AdminUserListItem) => void;
  statusPendingId?: string | null;
}

export function UsersTable({
  users,
  currentUserId,
  onViewProfile,
  onToggleStatus,
  statusPendingId,
}: UsersTableProps) {
  if (users.length === 0) {
    return (
      <EmptyState
        icon={<Users className="h-7 w-7" />}
        title="No users found"
        description="Try adjusting your search or filters."
        className="rounded-xl border border-dashed border-border/70 bg-surface/40"
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>User</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Joined</TableHead>
          <TableHead>Last login</TableHead>
          <TableHead>Current course</TableHead>
          <TableHead>Current lesson</TableHead>
          <TableHead className="text-right">XP</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => {
          const isSelf = user.id === currentUserId;
          const pending = statusPendingId === user.id;
          return (
            <TableRow key={user.id} data-state={!user.isActive ? 'selected' : undefined}>
              <TableCell>
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar size="sm">
                    {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt="" /> : null}
                    <AvatarFallback>{initials(user.displayName, user.email)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <Text className="max-w-[13rem] truncate font-medium leading-tight text-foreground">
                      {user.displayName}
                    </Text>
                    <Text size="caption" className="max-w-[13rem] truncate text-foreground-muted">
                      {user.email}
                    </Text>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="capitalize">
                  {roleLabel(user.role)}
                </Badge>
              </TableCell>
              <TableCell>
                <Text size="sm" className="text-foreground-secondary">
                  {formatShortDate(user.createdAt)}
                </Text>
              </TableCell>
              <TableCell>
                <Text size="sm" className="text-foreground-secondary">
                  {formatShortDate(user.lastLoginAt)}
                </Text>
              </TableCell>
              <TableCell>
                <Text size="sm" className="max-w-[10rem] truncate text-foreground-secondary">
                  {user.currentCourseTitle ?? '—'}
                </Text>
              </TableCell>
              <TableCell>
                <Text size="sm" className="max-w-[10rem] truncate text-foreground-secondary">
                  {user.currentLessonTitle ?? '—'}
                </Text>
              </TableCell>
              <TableCell className="text-right tabular-nums font-medium">
                {user.xp.toLocaleString()}
              </TableCell>
              <TableCell>
                <Badge variant={user.isActive ? 'success' : 'error'}>
                  {user.isActive ? 'Active' : 'Disabled'}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  <SimpleTooltip content="View profile">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`View profile for ${user.displayName}`}
                      onClick={() => onViewProfile(user)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </SimpleTooltip>
                  <SimpleTooltip
                    content={
                      isSelf
                        ? 'You cannot disable your own account'
                        : user.isActive
                          ? 'Disable account'
                          : 'Enable account'
                    }
                  >
                    <span>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={isSelf || pending}
                        aria-label={
                          user.isActive
                            ? `Disable ${user.displayName}`
                            : `Enable ${user.displayName}`
                        }
                        onClick={() => onToggleStatus(user)}
                      >
                        {user.isActive ? (
                          <Ban className="h-4 w-4 text-error" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 text-success" />
                        )}
                      </Button>
                    </span>
                  </SimpleTooltip>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
