import { useEffect, useState } from 'react';
import { Calendar, Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import * as authService from '../services/authService';
import {
  validateChangePasswordForm,
  validateProfileForm,
} from '../utils/validators';

function formatTimestamp(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileServerError, setProfileServerError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordServerError, setPasswordServerError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      email: user?.email || '',
    });
  }, [user]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
    if (profileErrors[name]) {
      setProfileErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (profileServerError) setProfileServerError('');
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (savingProfile) return;

    const validationErrors = validateProfileForm(profileForm);
    if (Object.keys(validationErrors).length > 0) {
      setProfileErrors(validationErrors);
      return;
    }

    setSavingProfile(true);
    setProfileServerError('');

    try {
      await updateProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
      });
      showToast('Account details updated successfully.', 'success');
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Unable to update account details.';
      setProfileServerError(msg);
      if (err.response?.data?.errors) {
        setProfileErrors(err.response.data.errors);
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    if (passwordErrors[name]) {
      setPasswordErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (passwordServerError) setPasswordServerError('');
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (savingPassword) return;

    const validationErrors = validateChangePasswordForm(passwordForm);
    if (Object.keys(validationErrors).length > 0) {
      setPasswordErrors(validationErrors);
      return;
    }

    setSavingPassword(true);
    setPasswordServerError('');

    try {
      await authService.changePassword(passwordForm);
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to update password.';
      setPasswordServerError(msg);
      if (err.response?.data?.errors) {
        setPasswordErrors(err.response.data.errors);
      }
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#22322F]">Account Settings</h1>
        <p className="text-sm text-[#17544D] mt-1">
          View and manage the registration details associated with your Sweety
          account
        </p>
      </div>

      {/* Registration Details Summary Card */}
      <section className="rounded-2xl border border-[#D5E8E4] bg-white p-6 shadow-card">
        <div className="flex items-center gap-3 pb-4 border-b border-[#F0F6F6]">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E4F5F0] text-[#17544D]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#22322F]">
              Registered Account Information
            </h2>
            <p className="text-xs text-[#22322F]/65">
              Details saved when you created your account
            </p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#F0F6F6] p-4 border border-[#D5E8E4]">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#17544D]">
              <User className="h-3.5 w-3.5" />
              <span>Full Name</span>
            </dt>
            <dd className="mt-1.5 text-sm font-semibold text-[#22322F] break-words">
              {user?.name || '—'}
            </dd>
          </div>

          <div className="rounded-xl bg-[#F0F6F6] p-4 border border-[#D5E8E4]">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#17544D]">
              <Mail className="h-3.5 w-3.5" />
              <span>Email Address</span>
            </dt>
            <dd
              className="mt-1.5 text-sm font-semibold text-[#22322F] truncate"
              title={user?.email || ''}
            >
              {user?.email || '—'}
            </dd>
          </div>

          <div className="rounded-xl bg-[#F0F6F6] p-4 border border-[#D5E8E4]">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#17544D]">
              <Lock className="h-3.5 w-3.5" />
              <span>Password</span>
            </dt>
            <dd className="mt-1.5 text-sm font-semibold text-[#22322F]">
              ••••••••
            </dd>
          </div>

          <div className="rounded-xl bg-[#F0F6F6] p-4 border border-[#D5E8E4]">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#17544D]">
              <Calendar className="h-3.5 w-3.5" />
              <span>Registered On</span>
            </dt>
            <dd className="mt-1.5 text-sm font-semibold text-[#22322F]">
              {formatTimestamp(user?.createdAt)}
            </dd>
          </div>
        </dl>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Edit Profile Details */}
        <section className="rounded-2xl border border-[#D5E8E4] bg-white p-6 shadow-card">
          <h2 className="text-lg font-bold text-[#22322F]">
            Update Profile Details
          </h2>
          <p className="text-xs text-[#22322F]/65 mt-1 mb-5">
            Update your full name or login email address.
          </p>

          {profileServerError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {profileServerError}
            </div>
          )}

          <form onSubmit={handleProfileSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="settings-name"
                className="block text-sm font-medium text-[#22322F] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="settings-name"
                name="name"
                type="text"
                value={profileForm.name}
                onChange={handleProfileChange}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#22322F] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30 ${
                  profileErrors.name
                    ? 'border-red-400'
                    : 'border-[#D5E8E4] focus:border-[#17544D]'
                }`}
              />
              {profileErrors.name && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {profileErrors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="settings-email"
                className="block text-sm font-medium text-[#22322F] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="settings-email"
                name="email"
                type="email"
                value={profileForm.email}
                onChange={handleProfileChange}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#22322F] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30 ${
                  profileErrors.email
                    ? 'border-red-400'
                    : 'border-[#D5E8E4] focus:border-[#17544D]'
                }`}
              />
              {profileErrors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {profileErrors.email}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-xl bg-[#17544D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0E3B3E] disabled:opacity-60 transition-colors"
            >
              {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="rounded-2xl border border-[#D5E8E4] bg-white p-6 shadow-card">
          <div className="flex items-start justify-between gap-2 mb-5">
            <div>
              <h2 className="text-lg font-bold text-[#22322F]">
                Change Password
              </h2>
              <p className="text-xs text-[#22322F]/65 mt-1">
                Keep your account secure with a strong password.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#17544D] hover:bg-[#F0F6F6]"
            >
              {showPasswords ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Hide</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>Show</span>
                </>
              )}
            </button>
          </div>

          {passwordServerError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {passwordServerError}
            </div>
          )}

          <form
            onSubmit={handlePasswordSubmit}
            noValidate
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="settings-current-password"
                className="block text-sm font-medium text-[#22322F] mb-1.5"
              >
                Current Password
              </label>
              <input
                id="settings-current-password"
                name="currentPassword"
                type={showPasswords ? 'text' : 'password'}
                value={passwordForm.currentPassword}
                onChange={handlePasswordChange}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#22322F] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30 ${
                  passwordErrors.currentPassword
                    ? 'border-red-400'
                    : 'border-[#D5E8E4] focus:border-[#17544D]'
                }`}
              />
              {passwordErrors.currentPassword && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {passwordErrors.currentPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="settings-new-password"
                className="block text-sm font-medium text-[#22322F] mb-1.5"
              >
                New Password
              </label>
              <input
                id="settings-new-password"
                name="newPassword"
                type={showPasswords ? 'text' : 'password'}
                placeholder="Min 8 chars, upper, lower & number"
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#22322F] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30 ${
                  passwordErrors.newPassword
                    ? 'border-red-400'
                    : 'border-[#D5E8E4] focus:border-[#17544D]'
                }`}
              />
              {passwordErrors.newPassword && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {passwordErrors.newPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="settings-confirm-password"
                className="block text-sm font-medium text-[#22322F] mb-1.5"
              >
                Confirm New Password
              </label>
              <input
                id="settings-confirm-password"
                name="confirmPassword"
                type={showPasswords ? 'text' : 'password'}
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#22322F] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30 ${
                  passwordErrors.confirmPassword
                    ? 'border-red-400'
                    : 'border-[#D5E8E4] focus:border-[#17544D]'
                }`}
              />
              {passwordErrors.confirmPassword && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {passwordErrors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="rounded-xl bg-[#17544D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0E3B3E] disabled:opacity-60 transition-colors"
            >
              {savingPassword ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
