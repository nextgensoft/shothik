'use client';


interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function Logo({ size = 'md', className = '' }: LogoProps) {
  const sizeMap = {
    sm: { box: 'w-8 h-8 rounded-lg', text: 'text-sm' },
    md: { box: 'w-10 h-10 rounded-xl', text: 'text-lg' },
    lg: { box: 'w-12 h-12 rounded-2xl', text: 'text-xl' },
    xl: { box: 'w-16 h-16 rounded-2xl', text: 'text-3xl' },
  };

  const currentSize = sizeMap[size];

  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={currentSize.box + ' ' + className}>
      <path fill="#00775d" d="M3 12Q3 2 13 2H27Q37 2 37 12V25Q37 35 27 35H15L5 40L6 32Q3 30 3 25Z"/>
      <path d="M11 19L17 25L29 13" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="33" cy="7" r="6" fill="#ef5044" stroke="white" strokeWidth="2"/>
    </svg>
  );
}
