import { useEffect, useState } from 'react';
import { READING_SLOTS } from '../utils/constants';
import { getLocalTodayString } from '../utils/dateUtils';
import { validateGlucoseReadingForm } from '../utils/validators';

export default function ReadingForm({
  initialData = null,
  onSubmit,
  onCancel,
  submitting = false,
  serverError = '',
  serverFieldErrors = {},
}) {
  const [formData, setFormData] = useState({
    date: initialData?.date || getLocalTodayString(),
    slot: initialData?.slot || READING_SLOTS[0],
    value: initialData?.value !== undefined ? String(initialData.value) : '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFormData({
      date: initialData?.date || getLocalTodayString(),
      slot: initialData?.slot || READING_SLOTS[0],
      value: initialData?.value !== undefined ? String(initialData.value) : '',
    });
    setErrors({});
  }, [initialData]);

  useEffect(() => {
    if (serverFieldErrors && Object.keys(serverFieldErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverFieldErrors }));
    }
  }, [serverFieldErrors]);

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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validateGlucoseReadingForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    await onSubmit({
      date: formData.date,
      slot: formData.slot,
      value: Number(formData.value.trim()),
    });
  };

  const today = getLocalTodayString();

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-[#E56B55] bg-[#FDECE9] px-4 py-3 text-sm font-medium text-[#22322F]"
        >
          {serverError}
        </div>
      )}

      <div>
        <label
          htmlFor="reading-date"
          className="block text-sm font-medium text-[#22322F] mb-1.5"
        >
          Date
        </label>
        <input
          id="reading-date"
          name="date"
          type="date"
          max={today}
          value={formData.date}
          onChange={handleChange}
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#22322F] bg-white focus:outline-none focus:ring-2 focus:ring-[#17544D]/30 ${
            errors.date ? 'border-red-400' : 'border-[#D5E8E4] focus:border-[#17544D]'
          }`}
        />
        {errors.date && (
          <p className="mt-1 text-xs font-medium text-red-600">{errors.date}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="reading-slot"
          className="block text-sm font-medium text-[#22322F] mb-1.5"
        >
          Reading Slot
        </label>
        <select
          id="reading-slot"
          name="slot"
          value={formData.slot}
          onChange={handleChange}
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#22322F] bg-white focus:outline-none focus:ring-2 focus:ring-[#17544D]/30 ${
            errors.slot ? 'border-red-400' : 'border-[#D5E8E4] focus:border-[#17544D]'
          }`}
        >
          {READING_SLOTS.map((slot) => (
            <option key={slot} value={slot}>
              {slot}
            </option>
          ))}
        </select>
        {errors.slot && (
          <p className="mt-1 text-xs font-medium text-red-600">{errors.slot}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="reading-value"
          className="block text-sm font-medium text-[#22322F] mb-1.5"
        >
          Glucose Value (mg/dL)
        </label>
        <input
          id="reading-value"
          name="value"
          type="number"
          step="1"
          min="40"
          max="600"
          placeholder="e.g. 118"
          value={formData.value}
          onChange={handleChange}
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#22322F] bg-white focus:outline-none focus:ring-2 focus:ring-[#17544D]/30 ${
            errors.value ? 'border-red-400' : 'border-[#D5E8E4] focus:border-[#17544D]'
          }`}
        />
        {errors.value ? (
          <p className="mt-1 text-xs font-medium text-red-600">{errors.value}</p>
        ) : (
          <p className="mt-1 text-xs text-[#22322F]/60">
            Enter a whole number between 40 and 600 mg/dL.
          </p>
        )}
      </div>

      <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-xl border border-[#D5E8E4] bg-white px-4 py-2.5 text-sm font-medium text-[#22322F] hover:bg-[#F0F6F6] transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-[#17544D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0E3B3E] disabled:opacity-60 transition-colors"
        >
          {submitting
            ? initialData
              ? 'Updating...'
              : 'Saving...'
            : initialData
              ? 'Update Reading'
              : 'Save Reading'}
        </button>
      </div>
    </form>
  );
}
