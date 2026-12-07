import { X } from 'lucide-react';
import ReadingForm from './ReadingForm';

export default function ReadingModal({
  isOpen,
  initialData = null,
  onClose,
  onSubmit,
  submitting = false,
  serverError = '',
  serverFieldErrors = {},
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#22322F]/40 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reading-modal-title"
    >
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 shadow-xl border border-[#D5E8E4]">
        <div className="flex items-center justify-between border-b border-[#F0F6F6] pb-3 mb-4">
          <div>
            <h2
              id="reading-modal-title"
              className="text-lg font-bold text-[#22322F]"
            >
              {initialData ? 'Edit Glucose Reading' : 'Add Glucose Reading'}
            </h2>
            <p className="text-xs text-[#22322F]/65 mt-0.5">
              {initialData
                ? 'Update your recorded blood glucose measurement.'
                : 'Log a blood glucose measurement (up to 4 slots per day).'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1 text-[#22322F]/50 hover:bg-[#F0F6F6] hover:text-[#22322F]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ReadingForm
          initialData={initialData}
          onSubmit={onSubmit}
          onCancel={onClose}
          submitting={submitting}
          serverError={serverError}
          serverFieldErrors={serverFieldErrors}
        />
      </div>
    </div>
  );
}
