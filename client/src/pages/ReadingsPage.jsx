import { useCallback, useEffect, useState } from 'react';
import { FileSpreadsheet, FilterX, Plus } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import Pagination from '../components/Pagination';
import ReadingList from '../components/ReadingList';
import ReadingModal from '../components/ReadingModal';
import { useToast } from '../hooks/useToast';
import * as readingService from '../services/readingService';
import { READING_SLOTS } from '../utils/constants';
import { getLocalTodayString } from '../utils/dateUtils';
import { exportReadingsToExcel } from '../utils/exportExcel';

const PAGE_LIMIT = 10;

export default function ReadingsPage() {
  const { showToast } = useToast();

  const [readings, setReadings] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [filters, setFilters] = useState({
    date: '',
    slot: '',
    page: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formServerError, setFormServerError] = useState('');
  const [formFieldErrors, setFormFieldErrors] = useState({});

  // Delete state
  const [deletingReading, setDeletingReading] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const loadReadings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await readingService.getReadings({
        date: filters.date,
        slot: filters.slot,
        page: filters.page,
        limit: PAGE_LIMIT,
      });
      setReadings(data.readings || []);
      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load glucose readings. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadReadings();
  }, [loadReadings]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
      page: 1,
    }));
  };

  const handleClearFilters = () => {
    setFilters({ date: '', slot: '', page: 1 });
  };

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
      await loadReadings();
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Failed to save glucose reading.';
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
      await loadReadings();
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to delete reading.',
        'error'
      );
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters = Boolean(filters.date || filters.slot);

  const handleDownloadExcel = async () => {
    if (exporting || pagination.total === 0) return;
    setExporting(true);
    try {
      const data = await readingService.getReadings({
        date: filters.date,
        slot: filters.slot,
      });
      const allReadings = data.readings || [];
      if (!allReadings.length) {
        showToast('No glucose readings available to export.', 'warning');
        return;
      }
      await exportReadingsToExcel({
        readings: allReadings,
        filters,
      });
      showToast(
        `Downloaded ${allReadings.length} reading${
          allReadings.length === 1 ? '' : 's'
        } to Excel.`,
        'success'
      );
    } catch {
      showToast('Failed to export Excel file. Please try again.', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#22322F]">Glucose Readings</h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleDownloadExcel}
            disabled={exporting || loading || pagination.total === 0}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#D5E8E4] bg-white px-4 py-2.5 text-sm font-semibold text-[#17544D] shadow-sm hover:bg-[#F0F6F6] disabled:opacity-50 transition-colors"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>{exporting ? 'Exporting...' : 'Download Excel'}</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#17544D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0E3B3E] transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Glucose Reading</span>
          </button>
        </div>
      </div>

      {/* Filters Card */}
      <section className="rounded-2xl border border-[#D5E8E4] bg-white p-4 sm:p-5 shadow-card">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label
              htmlFor="filter-date"
              className="block text-xs font-semibold uppercase tracking-wide text-[#17544D] mb-1.5"
            >
              Filter by Date
            </label>
            <input
              id="filter-date"
              name="date"
              type="date"
              max={getLocalTodayString()}
              value={filters.date}
              onChange={handleFilterChange}
              className="w-full rounded-xl border border-[#D5E8E4] px-3.5 py-2 text-sm text-[#22322F] focus:border-[#17544D] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30"
            />
          </div>

          <div>
            <label
              htmlFor="filter-slot"
              className="block text-xs font-semibold uppercase tracking-wide text-[#17544D] mb-1.5"
            >
              Filter by Slot
            </label>
            <select
              id="filter-slot"
              name="slot"
              value={filters.slot}
              onChange={handleFilterChange}
              className="w-full rounded-xl border border-[#D5E8E4] px-3.5 py-2 text-sm text-[#22322F] bg-white focus:border-[#17544D] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30"
            >
              <option value="">All slots</option>
              {READING_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5E8E4] px-4 py-2 text-sm font-medium text-[#22322F] hover:bg-[#F0F6F6] transition-colors"
              >
                <FilterX className="h-4 w-4 text-[#17544D]" />
                <span>Clear Filters</span>
              </button>
            )}
            <span className="text-xs font-medium text-[#22322F]/70">
              {pagination.total} reading{pagination.total === 1 ? '' : 's'} found
            </span>
          </div>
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
        <LoadingSpinner label="Loading readings..." />
      ) : readings.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters
              ? 'No glucose readings match your filters.'
              : 'No glucose readings recorded yet.'
          }
          description={
            hasActiveFilters
              ? 'Try clearing your date or slot filter, or add a new reading.'
              : 'Start logging your daily glucose readings to build your history.'
          }
          actionLabel={hasActiveFilters ? 'Clear Filters' : '+ Add Glucose Reading'}
          onAction={hasActiveFilters ? handleClearFilters : openAddModal}
        />
      ) : (
        <>
          <ReadingList
            readings={readings}
            onEdit={openEditModal}
            onDelete={(reading) => setDeletingReading(reading)}
          />

          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            pageSize={PAGE_LIMIT}
            onPageChange={(nextPage) =>
              setFilters((prev) => ({ ...prev, page: nextPage }))
            }
          />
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
