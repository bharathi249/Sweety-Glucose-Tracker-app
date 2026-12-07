export function BrandIcon({ size = 'md', surface = 'dark' }) {
  const dimensions =
    size === 'lg'
      ? 'h-14 w-14 rounded-2xl'
      : size === 'sm'
        ? 'h-9 w-9 rounded-xl'
        : 'h-11 w-11 rounded-2xl';

  const bgGradient =
    surface === 'light'
      ? 'bg-gradient-to-br from-[#17544D] to-[#229473] shadow-md ring-1 ring-[#17544D]/15'
      : 'bg-gradient-to-br from-[#229473] to-[#4CC9A7] shadow-md ring-1 ring-white/25';

  const svgSize = size === 'lg' ? 'h-8 w-8' : size === 'sm' ? 'h-5 w-5' : 'h-6 w-6';

  return (
    <div
      className={`flex shrink-0 items-center justify-center ${dimensions} ${bgGradient}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={svgSize}
      >
        <path
          d="M16 4C16 4 7.5 13.4 7.5 19.8C7.5 24.5 11.3 28 16 28C20.7 28 24.5 24.5 24.5 19.8C24.5 13.4 16 4 16 4Z"
          fill="white"
          fillOpacity="0.18"
          stroke="white"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 20.5H13L14.7 17L17.3 23L19 19.5H21.5"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="11.5" r="1.3" fill="white" fillOpacity="0.85" />
      </svg>
    </div>
  );
}

export default function BrandLogo({ size = 'md' }) {
  return (
    <div className="flex items-center gap-3">
      <BrandIcon size={size} surface="dark" />
      <div className="min-w-0">
        <span className="block text-lg font-bold tracking-tight text-white leading-none">
          Sweety
        </span>
        <span className="mt-1 block text-[11px] font-medium tracking-wide text-[#BEF9E7]">
          Blood Glucose Tracker
        </span>
      </div>
    </div>
  );
}
