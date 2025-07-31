import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const UserManagementTab = () => {
  const [users, setUsers] = useState([
    {
      id: 1,
      name: 'Sarah Johnson',
      email: 'sarah.johnson@company.com',
      role: 'admin',
      status: 'active',
      lastLogin: '2025-07-29T10:30:00',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
      permissions: ['manage_users', 'manage_campaigns', 'view_analytics', 'manage_settings']
    },
    {
      id: 2,
      name: 'Michael Rodriguez',
      email: 'michael.rodriguez@company.com',
      role: 'manager',
      status: 'active',
      lastLogin: '2025-07-29T09:15:00',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      permissions: ['manage_campaigns', 'view_analytics']
    },
    {
      id: 3,
      name: 'Emily Chen',
      email: 'emily.chen@company.com',
      role: 'agent',
      status: 'active',
      lastLogin: '2025-07-29T11:00:00',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
      permissions: ['view_campaigns']
    },
    {
      id: 4,
      name: 'David Thompson',
      email: 'david.thompson@company.com',
      role: 'agent',
      status: 'inactive',
      lastLogin: '2025-07-25T16:45:00',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      permissions: ['view_campaigns']
    }
  ]);

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    email: '',
    role: 'agent',
    permissions: []
  });

  const roleOptions = [
    { value: 'admin', label: 'Administrator' },
    { value: 'manager', label: 'Manager' },
    { value: 'agent', label: 'Agent' }
  ];

  const permissionOptions = [
    { value: 'manage_users', label: 'Manage Users' },
    { value: 'manage_campaigns', label: 'Manage Campaigns' },
    { value: 'view_analytics', label: 'View Analytics' },
    { value: 'manage_settings', label: 'Manage Settings' },
    { value: 'view_campaigns', label: 'View Campaigns' }
  ];

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-error/10 text-error border-error/20';
      case 'manager':
        return 'bg-warning/10 text-warning border-warning/20';
      case 'agent':
        return 'bg-primary/10 text-primary border-primary/20';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getStatusColor = (status) => {
    return status === 'active' ?'bg-success/10 text-success border-success/20' :'bg-muted text-muted-foreground border-border';
  };

  const formatLastLogin = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return date.toLocaleDateString();
  };

  const handleInviteUser = () => {
    const newUser = {
      id: users.length + 1,
      name: 'New User',
      email: inviteForm.email,
      role: inviteForm.role,
      status: 'pending',
      lastLogin: null,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face',
      permissions: inviteForm.permissions
    };

    setUsers(prev => [...prev, newUser]);
    setInviteForm({ email: '', role: 'agent', permissions: [] });
    setShowInviteModal(false);
  };

  const toggleUserStatus = (userId) => {
    setUsers(prev => prev.map(user => 
      user.id === userId 
        ? { ...user, status: user.status === 'active' ? 'inactive' : 'active' }
        : user
    ));
  };

  const deleteUser = (userId) => {
    setUsers(prev => prev.filter(user => user.id !== userId));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">User Management</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage team members, roles, and permissions
          </p>
        </div>
        <Button
          onClick={() => setShowInviteModal(true)}
          iconName="UserPlus"
          iconPosition="left"
          iconSize={16}
        >
          Invite User
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-primary/10 text-primary rounded-lg">
              <Icon name="Users" size={20} />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{users.length}</div>
              <div className="text-sm text-muted-foreground">Total Users</div>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-success/10 text-success rounded-lg">
              <Icon name="UserCheck" size={20} />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">
                {users.filter(u => u.status === 'active').length}
              </div>
              <div className="text-sm text-muted-foreground">Active Users</div>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-error/10 text-error rounded-lg">
              <Icon name="Shield" size={20} />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">
                {users.filter(u => u.role === 'admin').length}
              </div>
              <div className="text-sm text-muted-foreground">Administrators</div>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-warning/10 text-warning rounded-lg">
              <Icon name="Clock" size={20} />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">
                {users.filter(u => u.status === 'pending').length}
              </div>
              <div className="text-sm text-muted-foreground">Pending Invites</div>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-lg font-medium text-foreground">Team Members</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-medium text-muted-foreground">User</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-muted-foreground">Role</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-muted-foreground">Last Login</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-muted-foreground">Permissions</th>
                <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-muted/30">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-sm font-medium text-foreground">{user.name}</div>
                        <div className="text-sm text-muted-foreground">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getRoleColor(user.role)}`}>
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(user.status)}`}>
                      {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {user.lastLogin ? formatLastLogin(user.lastLogin) : 'Never'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-muted-foreground">
                      {user.permissions.length} permissions
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleUserStatus(user.id)}
                        iconName={user.status === 'active' ? 'UserX' : 'UserCheck'}
                        iconSize={14}
                      >
                        {user.status === 'active' ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteUser(user.id)}
                        iconName="Trash2"
                        iconSize={14}
                        className="text-error hover:text-error"
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite User Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card border border-border rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-foreground">Invite New User</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowInviteModal(false)}
                iconName="X"
                iconSize={16}
              />
            </div>

            <div className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                value={inviteForm.email}
                onChange={(e) => setInviteForm(prev => ({ ...prev, email: e.target.value }))}
                placeholder="user@company.com"
                required
              />

              <Select
                label="Role"
                options={roleOptions}
                value={inviteForm.role}
                onChange={(value) => setInviteForm(prev => ({ ...prev, role: value }))}
                description="Select the user's role and access level"
              />

              <div className="flex items-center justify-end space-x-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowInviteModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleInviteUser}
                  iconName="Send"
                  iconPosition="left"
                  iconSize={16}
                >
                  Send Invite
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagementTab;