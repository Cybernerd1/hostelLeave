/**
 * Shared: Profile Page
 * Shows the logged-in user's details and allows password change.
 */

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/Card';
import api from '@/services/api';
import { getRoleLabel } from '@/utils/roleConfig';
import { useFeedback } from '@/components/ui/FeedbackProvider';
import './ProfilePage.css';
import { Eye, EyeOff } from "lucide-react";

export function ProfilePage() {
  const { user } = useAuth();
  const { error: showError, success } = useFeedback();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
const [showCurrentPassword, setShowCurrentPassword] = useState(false);
const [showNewPassword, setShowNewPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showError('New passwords do not match.');
      return;
    }
    if (currentPassword === newPassword) {
      showError('New password must be different from current password.');
      return;
    }
    if (
      newPassword.length < 8 ||
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/.test(newPassword)
    ) {
      showError('Password must be at least 8 characters and include uppercase and lowercase letters, a number, and a special character (@$!%*?&).');
      return;
    }
    setSaving(true);
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword, confirmPassword });
      success('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      showError(axiosErr.response?.data?.message || 'Failed to change password.');
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() ?? '?';

  const studentProfile = user?.role === 'student' ? user.profile as {
    hostelId?: { name?: string };
    roomId?: { roomNumber?: string; capacity?: number };
    allocatedAt?: string;
    allocationStatus?: string;
  } | undefined : undefined;

  return (
    <div className="profile-page animate-fade-in-up">
      <div className="profile-page__header">
        <h1 className="profile-page__title">My Profile</h1>
        <p className="profile-page__subtitle">View and manage your account</p>
      </div>

      <div className="profile-page__grid">
        {/* User Card */}
        <Card variant="default" padding="lg">
          <div className="profile-card">
            <div className="profile-card__avatar">{initials}</div>
            <div className="profile-card__info">
              <h2 className="profile-card__name">{user?.name}</h2>
              <span className="profile-card__role-badge">{getRoleLabel(user?.role ?? '')}</span>
            </div>
            <div className="profile-card__details">
              <div className="profile-detail-row">
                <span className="profile-detail-label">Email</span>
                <span className="profile-detail-value">{user?.email}</span>
              </div>
              <div className="profile-detail-row">
                <span className="profile-detail-label">Role</span>
                <span className="profile-detail-value">{getRoleLabel(user?.role ?? '')}</span>
              </div>
              <div className="profile-detail-row">
                <span className="profile-detail-label">Status</span>
                <span className={`status-badge status-badge--${user?.isActive ? 'approved' : 'rejected'}`}>
                  {user?.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {user?.role === 'student' && (
          <Card variant="default" padding="lg">
            <h3 className="profile-section__title">Hostel Allocation</h3>
            <div className="profile-card__details">
              <div className="profile-detail-row"><span className="profile-detail-label">Status</span><span className="profile-detail-value">{studentProfile?.allocationStatus === 'active' || studentProfile?.roomId ? 'Allocated' : 'Awaiting Hostel Allocation'}</span></div>
              <div className="profile-detail-row"><span className="profile-detail-label">Hostel</span><span className="profile-detail-value">{studentProfile?.hostelId?.name || '—'}</span></div>
              <div className="profile-detail-row"><span className="profile-detail-label">Room</span><span className="profile-detail-value">{studentProfile?.roomId?.roomNumber || '—'}</span></div>
              <div className="profile-detail-row"><span className="profile-detail-label">Room Capacity</span><span className="profile-detail-value">{studentProfile?.roomId?.capacity ?? '—'}</span></div>
              <div className="profile-detail-row"><span className="profile-detail-label">Allocation Date</span><span className="profile-detail-value">{studentProfile?.allocatedAt ? new Date(studentProfile.allocatedAt).toLocaleDateString() : '—'}</span></div>
            </div>
          </Card>
        )}

        {/* Change Password */}
       

<Card variant="default" padding="lg">
  <h3 className="profile-section__title">Change Password</h3>
  <form className="profile-form" onSubmit={handleChangePassword}>
    
    <div className="form-group">
      <label className="form-label" htmlFor="currentPassword">
        Current Password
      </label>
      <div className="password-input-wrapper">
        <input
          id="currentPassword"
          type={showCurrentPassword ? "text" : "password"}
          className="form-input"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
          autoComplete="current-password"
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
          aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
        >
          {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>

    <div className="form-group">
      <label className="form-label" htmlFor="newPassword">
        New Password
      </label>
      <div className="password-input-wrapper">
        <input
          id="newPassword"
          type={showNewPassword ? "text" : "password"}
          className="form-input"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setShowNewPassword(!showNewPassword)}
          aria-label={showNewPassword ? "Hide new password" : "Show new password"}
        >
          {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>

    <div className="form-group">
      <label className="form-label" htmlFor="confirmPassword">
        Confirm New Password
      </label>
      <div className="password-input-wrapper">
        <input
          id="confirmPassword"
          type={showConfirmPassword ? "text" : "password"}
          className="form-input"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          autoComplete="new-password"
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
        >
          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>

    <button type="submit" className="btn btn--primary" disabled={saving}>
      {saving ? "Saving…" : "Update Password"}
    </button>
  </form>
</Card>

      </div>
    </div>
  );
}
