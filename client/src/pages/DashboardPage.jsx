import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ClipboardCheck,
  HeartPulse,
  Plus,
  TrendingDown,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import ReadingList from '../components/ReadingList';
import ReadingModal from '../components/ReadingModal';
import SummaryCard from '../components/SummaryCard';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import * as readingService from '../services/readingService';
import * as reportService from '../services/reportService';
import {
  formatFullDate,
  getLocalTodayString,
  getTimeBasedGreeting,
} from '../utils/dateUtils';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [todayReport, setTodayReport] = useState(null);
  const [recentReadings, setRecentReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add/Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formServerError, setFormServerError] = useState('');
  const [formFieldErrors, setFormFieldErrors] = useState({});

  // Delete Confirm state
  const [deletingReading, setDeletingReading] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const todayStr = getLocalTodayString();

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dailyData, recentData] = await Promise.all([
        reportService.getDailyReport(todayStr),
        readingService.getReadings({ page: 1, limit: 8 }),
      ]);
      setTodayReport(dailyData);
      setRecentReadings(recentData.readings || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to load dashboard data. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [todayStr]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const openAddModal = () => {
    setEditingReading(null);
    setFormServerError('');
    setFormFieldErrors({});
    setModalOpen(true);
  };

  const openEditModal = (reading) => {
    setEditingReading(reading);
    setFormServerError('');
    setFormFieldErrors({});
    setModalOpen(true);
  };

  const handleSaveReading = async (payload) => {
    setSubmitting(true);
    setFormServerError('');
    setFormFieldErrors({});

    try {
      if (editingReading) {
        await readingService.updateReading(editingReading.id, payload);
        showToast('Glucose reading updated successfully.', 'success');
      } else {
        await readingService.createReading(payload);
        showToast('Glucose reading added successfully.', 'success');
      }
      setModalOpen(false);
      await fetchDashboardData();
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Could not save glucose reading.';
      setFormServerError(msg);
      if (err.response?.data?.errors) {
        setFormFieldErrors(err.response.data.errors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingReading || deleting) return;
    setDeleting(true);
    try {
      await readingService.deleteReading(deletingReading.id);
      showToast('Glucose reading deleted.', 'success');
      setDeletingReading(null);
      await fetchDashboardData();
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to delete reading.',
        'error'
      );
    } finally {
      setDeleting(false);
    }
  };

  const stats = todayReport?.stats || {
    totalReadings: 0,
    highest: null,
    lowest: null,
    average: null,
  };
  const todayReadings = todayReport?.readings || [];

  return (
    <div className="space-y-6">
      {/* Greeting Header Card */}
      <section className="rounded-2xl bg-white p-4 sm:p-6 shadow-card border border-[#D5E8E4]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-3xl font-bold text-[#22322F] break-words">
              {getTimeBasedGreeting(user?.name)}
            </h1>
            <p className="mt-1 text-sm text-[#17544D] font-medium">
              Your daily glucose overview
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#22322F]/70">
              <Calendar className="h-3.5 w-3.5 text-[#17544D]" />
              <span>{formatFullDate()}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#17544D] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#0E3B3E] transition-colors shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Glucose Reading</span>
          </button>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading your glucose overview..." />
      ) : (
        <>
          {/* Today's Summary Cards */}
          <section aria-label="Today's glucose summary">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <SummaryCard
                title="Today's Average Glucose"
                value={
                  stats.average !== null ? stats.average.toFixed(1) : null
                }
                unit="mg/dL"
                subtitle={
                  stats.totalReadings > 0
                    ? `Across ${stats.totalReadings} reading${
                        stats.totalReadings === 1 ? '' : 's'
                      } today`
                    : 'No readings today'
                }
                icon={HeartPulse}
                variant="primary"
                highlight
              />
              <SummaryCard
                title="Today's Highest"
                value={stats.highest}
                unit="mg/dL"
                subtitle="Peak reading today"
                icon={TrendingUp}
                variant="accent"
              />
              <SummaryCard
                title="Today's Lowest"
                value={stats.lowest}
                unit="mg/dL"
                subtitle="Lowest reading today"
                icon={TrendingDown}
                variant="secondary"
              />
              <SummaryCard
                title="Total Readings Today"
                value={`${stats.totalReadings} / 4`}
                subtitle="Daily slot limit"
                icon={ClipboardCheck}
                variant="neutral"
                progress={{ current: stats.totalReadings, total: 4 }}
              />
            </div>
          </section>

          {/* Today's Readings */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#22322F]">
                Today&apos;s Glucose Readings
              </h2>
              <span className="rounded-full bg-[#D5E8E4] px-3 py-1 text-xs font-semibold text-[#17544D]">
                {todayReadings.length} recorded
              </span>
            </div>

            {todayReadings.length === 0 ? (
              <EmptyState
                title="No glucose readings recorded today."
                description="Log your Morning (fasting), After breakfast, After lunch, or After dinner reading to keep track of your daily glucose levels."
                actionLabel="+ Add Glucose Reading"
                onAction={openAddModal}
              />
            ) : (
              <ReadingList
                readings={todayReadings}
                onEdit={openEditModal}
                onDelete={(reading) => setDeletingReading(reading)}
              />
            )}
          </section>

          {/* Recent Reading History */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#22322F]">
                Recent Reading History
              </h2>
              <Link
                to="/readings"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#17544D] hover:underline"
              >
                <span>View all readings</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {recentReadings.length === 0 ? (
              <EmptyState
                title="No reading history yet."
                description="Your recent glucose measurements will appear here once you add your first reading."
              />
            ) : (
              <ReadingList
                readings={recentReadings}
                onEdit={openEditModal}
                onDelete={(reading) => setDeletingReading(reading)}
              />
            )}
          </section>
        </>
      )}

      <ReadingModal
        isOpen={modalOpen}
        initialData={editingReading}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveReading}
        submitting={submitting}
        serverError={formServerError}
        serverFieldErrors={formFieldErrors}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingReading)}
        title="Delete Glucose Reading"
        message={
          deletingReading
            ? `Are you sure you want to delete the ${deletingReading.slot} reading (${deletingReading.value} mg/dL) on ${deletingReading.date}?`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingReading(null)}
      />
    </div>
  );
}
