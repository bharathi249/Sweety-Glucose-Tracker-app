import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { BrandIcon } from '../components/BrandLogo';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { validateRegisterForm } from '../utils/validators';

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validateRegisterForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });
      showToast('Account created! Welcome to Sweety.', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const apiMessage =
        err.response?.data?.message || 'Registration failed. Please try again.';
      setServerError(apiMessage);
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F6F6] flex flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="flex flex-col items-center text-center mb-8">
          <BrandIcon size="lg" surface="light" />
          <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-[#22322F]">
            Sweety – Blood Glucose Tracker
          </h1>
          <p className="mt-1.5 text-sm text-[#17544D] font-medium">
            Create your account to start tracking your blood glucose
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 sm:p-8 shadow-card border border-[#D5E8E4]">
          <h2 className="text-xl font-bold text-[#22322F] mb-5">
            Create Account
          </h2>

          {serverError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="register-name"
                className="block text-sm font-medium text-[#22322F] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Jane Doe"
                value={formData.name}
                onChange={handleChange}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#22322F] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30 ${
                  errors.name
                    ? 'border-red-400'
                    : 'border-[#D5E8E4] focus:border-[#17544D]'
                }`}
              />
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-sm font-medium text-[#22322F] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#22322F] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30 ${
                  errors.email
                    ? 'border-red-400'
                    : 'border-[#D5E8E4] focus:border-[#17544D]'
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-sm font-medium text-[#22322F] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min 8 chars, upper, lower & number"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm text-[#22322F] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30 ${
                    errors.password
                      ? 'border-red-400'
                      : 'border-[#D5E8E4] focus:border-[#17544D]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#22322F]/50 hover:text-[#22322F]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-sm font-medium text-[#22322F] mb-1.5"
              >
                Confirm Password
              </label>
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#22322F] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30 ${
                  errors.confirmPassword
                    ? 'border-red-400'
                    : 'border-[#D5E8E4] focus:border-[#17544D]'
                }`}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#17544D] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#0E3B3E] disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#22322F]/75">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#17544D] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
