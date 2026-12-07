import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarRange,
  ClipboardCheck,
  FileSpreadsheet,
  HeartPulse,
  RotateCcw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import EmptyState from '../components/EmptyState';
import GlucoseTrendChart from '../components/GlucoseTrendChart';
import LoadingSpinner from '../components/LoadingSpinner';
import Pagination from '../components/Pagination';
import ReadingList from '../components/ReadingList';
import SummaryCard from '../components/SummaryCard';
import { useToast } from '../hooks/useToast';
import * as reportService from '../services/reportService';
import { formatDisplayDate, getLocalTodayString } from '../utils/dateUtils';
import { exportReportToExcel } from '../utils/exportExcel';

const REPORT_PAGE_SIZE = 12;

const REPORT_TABS = [
  {
    id: 'daily',
    label: 'Daily Report',
    description: 'Readings and statistics for the selected date only',
  },
  {
    id: 'month-to-date',
    label: 'Month-to-Date Report',
    description: 'Dynamic date range (defaults to 1st of month through today)',
  },
  {
    id: 'monthly',
    label: 'Monthly Report',
    description: 'Entire previous calendar month before the selected date',
  },
];

function getMonthStart(dateStr) {
  const [year, month] = dateStr.split('-');
  return `${year}-${month}-01`;
}

export default function ReportsPage() {
  const { showToast } = useToast();
  const todayStr = getLocalTodayString();
  const [activeTab, setActiveTab] = useState('daily');
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [mtdStartDate, setMtdStartDate] = useState(getMonthStart(todayStr));
  const [mtdEndDate, setMtdEndDate] = useState(todayStr);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [exporting, setExporting] = useState(false);

  const singleDateInputRef = useRef(null);
  const mtdStartInputRef = useRef(null);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let data;
      if (activeTab === 'daily') {
        if (!selectedDate) return;
        data = await reportService.getDailyReport(selectedDate);
      } else if (activeTab === 'month-to-date') {
        if (!mtdStartDate || !mtdEndDate) return;
        if (mtdStartDate > mtdEndDate) {
          setError('Start date cannot be after end date.');
          setLoading(false);
          return;
        }
        data = await reportService.getMonthToDateReport({
          startDate: mtdStartDate,
          endDate: mtdEndDate,
        });
      } else {
        if (!selectedDate) return;
        data = await reportService.getMonthlyReport(selectedDate);
      }
      setReport(data);
      setCurrentPage(1);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to generate glucose report. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [activeTab, selectedDate, mtdStartDate, mtdEndDate]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handleOpenCalendar = () => {
    const inputEl =
      activeTab === 'month-to-date'
        ? mtdStartInputRef.current
        : singleDateInputRef.current;
    if (!inputEl) return;
    inputEl.focus();
    if (typeof inputEl.showPicker === 'function') {
      try {
        inputEl.showPicker();
      } catch {
        // Fallback to focus when showPicker is blocked
      }
    }
  };

  const handleMtdStartChange = (e) => {
    const nextStart = e.target.value;
    setMtdStartDate(nextStart);
    if (nextStart && mtdEndDate && nextStart > mtdEndDate) {
      setMtdEndDate(nextStart);
    }
  };

  const handleMtdEndChange = (e) => {
    const nextEnd = e.target.value;
    setMtdEndDate(nextEnd);
    if (nextEnd && mtdStartDate && nextEnd < mtdStartDate) {
      setMtdStartDate(getMonthStart(nextEnd));
    }
  };

  const handleResetMtdRange = () => {
    const today = getLocalTodayString();
    setMtdStartDate(getMonthStart(today));
    setMtdEndDate(today);
  };

  const isDefaultMtd =
    mtdStartDate === getMonthStart(mtdEndDate || todayStr) &&
    mtdEndDate === todayStr;

  const activeTabInfo = REPORT_TABS.find((t) => t.id === activeTab);
  const stats = report?.stats || {
    totalReadings: 0,
    highest: null,
    lowest: null,
    average: null,
  };
  const readings = report?.readings || [];

  const totalPages = Math.max(1, Math.ceil(readings.length / REPORT_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedReadings = useMemo(() => {
    const start = (safePage - 1) * REPORT_PAGE_SIZE;
    return readings.slice(start, start + REPORT_PAGE_SIZE);
  }, [readings, safePage]);

  const handleDownloadExcel = async () => {
    if (!report || !readings.length || exporting) return;
    setExporting(true);
    try {
      await exportReportToExcel({
        report,
        reportLabel: activeTabInfo?.label || 'Glucose Report',
        rangeLabel,
      });
      showToast('Excel report downloaded.', 'success');
    } catch {
      showToast('Failed to export Excel file. Please try again.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const rangeLabel = report
    ? report.startDate === report.endDate
      ? formatDisplayDate(report.selectedDate)
      : `${formatDisplayDate(report.startDate)} – ${formatDisplayDate(
          report.endDate
        )}`
    : activeTab === 'month-to-date'
      ? `${formatDisplayDate(mtdStartDate)} – ${formatDisplayDate(mtdEndDate)}`
      : formatDisplayDate(selectedDate);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#22322F]">Glucose Reports</h1>
      </div>

      {/* Report Controls */}
      <section className="rounded-2xl border border-[#D5E8E4] bg-white p-4 sm:p-5 shadow-card space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Report types"
            className="inline-flex flex-col sm:flex-row shrink-0 gap-1.5 rounded-xl bg-[#F0F6F6] p-1.5 border border-[#D5E8E4]"
          >
            {REPORT_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#17544D] text-white shadow-sm'
                      : 'text-[#22322F] hover:bg-white/70'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Date Pickers */}
          {activeTab === 'month-to-date' ? (
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="mtd-start-date"
                  className="w-11 sm:w-auto text-xs font-semibold uppercase tracking-wide text-[#17544D] whitespace-nowrap"
                >
                  From
                </label>
                <input
                  ref={mtdStartInputRef}
                  id="mtd-start-date"
                  aria-label="Start date"
                  type="date"
                  max={mtdEndDate || todayStr}
                  value={mtdStartDate}
                  onChange={handleMtdStartChange}
                  className="w-full sm:w-auto rounded-xl border border-[#D5E8E4] px-3 py-2 text-sm text-[#22322F] focus:border-[#17544D] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30"
                />
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="mtd-end-date"
                  className="w-11 sm:w-auto text-xs font-semibold uppercase tracking-wide text-[#17544D] whitespace-nowrap"
                >
                  To
                </label>
                <input
                  id="mtd-end-date"
                  aria-label="End date"
                  type="date"
                  min={mtdStartDate}
                  max={todayStr}
                  value={mtdEndDate}
                  onChange={handleMtdEndChange}
                  className="w-full sm:w-auto rounded-xl border border-[#D5E8E4] px-3 py-2 text-sm text-[#22322F] focus:border-[#17544D] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30"
                />
              </div>

              {!isDefaultMtd && (
                <button
                  type="button"
                  onClick={handleResetMtdRange}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D5E8E4] bg-[#F0F6F6] px-3 py-2 text-xs font-semibold text-[#22322F] hover:bg-[#E4F5F0] transition-colors self-start sm:self-auto"
                  title="Reset to 1st of current month through today"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#17544D]" />
                  <span>Reset MTD</span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <label
                htmlFor="report-date"
                className="w-11 sm:w-auto text-xs font-semibold uppercase tracking-wide text-[#17544D] whitespace-nowrap"
              >
                Date
              </label>
              <input
                ref={singleDateInputRef}
                id="report-date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full sm:w-auto rounded-xl border border-[#D5E8E4] px-3.5 py-2 text-sm text-[#22322F] focus:border-[#17544D] focus:outline-none focus:ring-2 focus:ring-[#17544D]/30"
              />
            </div>
          )}
        </div>

        {/* Selected Date Range Banner with Accessible Calendar Trigger */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl bg-[#F0F6F6] px-4 py-3 border border-[#D5E8E4]">
          <div className="flex items-center gap-2 text-sm text-[#22322F]">
            <button
              type="button"
              onClick={handleOpenCalendar}
              aria-label="Open calendar date picker"
              title="Open calendar date picker"
              className="inline-flex items-center justify-center rounded-lg p-1 text-[#17544D] hover:bg-[#E4F5F0] focus:outline-none focus:ring-2 focus:ring-[#17544D]/40 transition-colors"
            >
              <CalendarRange className="h-4 w-4 shrink-0" />
            </button>
            <span className="font-semibold">{activeTabInfo?.label}:</span>
            <button
              type="button"
              onClick={handleOpenCalendar}
              className="text-[#17544D] font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-[#17544D]/40 rounded px-1"
            >
              {rangeLabel}
            </button>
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
        <LoadingSpinner label="Calculating report statistics..." />
      ) : (
        <>
          {/* Summary Stats */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <SummaryCard
              title="Average Reading"
              value={
                stats.average !== null ? stats.average.toFixed(1) : null
              }
              unit="mg/dL"
              subtitle="Rounded to 1 decimal place"
              icon={HeartPulse}
              variant="primary"
              highlight
            />
            <SummaryCard
              title="Highest Reading"
              value={stats.highest}
              unit="mg/dL"
              subtitle="Maximum in report period"
              icon={TrendingUp}
              variant="accent"
            />
            <SummaryCard
              title="Lowest Reading"
              value={stats.lowest}
              unit="mg/dL"
              subtitle="Minimum in report period"
              icon={TrendingDown}
              variant="secondary"
            />
            <SummaryCard
              title="Total Readings"
              value={stats.totalReadings}
              subtitle="Recorded in period"
              icon={ClipboardCheck}
              variant="neutral"
            />
          </section>

          {readings.length === 0 ? (
            <EmptyState
              title={
                activeTab === 'daily'
                  ? 'No glucose readings found for this date.'
                  : 'No glucose readings found for this date range.'
              }
              description={`No measurements were logged during ${rangeLabel}. Try choosing a different date range.`}
            />
          ) : (
            <>
              {readings.length > 1 && (
                <GlucoseTrendChart
                  readings={readings}
                  title={`${activeTabInfo?.label} Trend (${rangeLabel})`}
                />
              )}

              <section className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <h2 className="text-lg font-bold text-[#22322F]">
                    Detailed Readings ({readings.length})
                  </h2>

                  <button
                    type="button"
                    onClick={handleDownloadExcel}
                    disabled={exporting}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#17544D] px-4 py-2.5 sm:py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#0E3B3E] disabled:opacity-60 transition-colors self-start sm:self-auto"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    <span>{exporting ? 'Exporting...' : 'Download Excel'}</span>
                  </button>
                </div>

                <ReadingList readings={paginatedReadings} showActions={false} />

                <Pagination
                  currentPage={safePage}
                  totalPages={totalPages}
                  totalItems={readings.length}
                  pageSize={REPORT_PAGE_SIZE}
                  onPageChange={setCurrentPage}
                />
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}
