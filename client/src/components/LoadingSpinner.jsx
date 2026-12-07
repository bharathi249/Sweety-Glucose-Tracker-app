export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3" role="status">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#D5E8E4] border-t-[#17544D]" />
      <p className="text-sm font-medium text-[#22322F]/75">{label}</p>
    </div>
  );
}
