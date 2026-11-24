import React from 'react';

/**
 * High-fidelity, official multi-color Google 'G' icon
 * Aligns seamlessly across light and dark backgrounds
 */
export function GoogleIcon({ className = "shrink-0", size = 18 }: { className?: string; size?: number }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      className={className} 
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.94 0 12s.45 3.84 1.25 5.42l4.03-3.15z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
      />
    </svg>
  );
}

/**
 * High-fidelity Apple logo silhouette icon
 * Aligns with both light and dark modes via fill="currentColor"
 */
export function AppleIcon({ 
  className = "shrink-0", 
  size = 18,
  fill = "currentColor",
  style
}: { 
  className?: string; 
  size?: number;
  fill?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 170 170" 
      fill={fill} 
      className={className} 
      style={style}
      aria-hidden="true"
    >
      <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.05-7.64-7.81-11.87-14.28-6.19-9.5-11.16-20.6-14.92-33.3-3.76-12.7-5.64-24.97-5.64-36.8 0-16.14 4.13-29.39 12.39-39.75 8.26-10.36 18.59-15.64 30.98-15.86 4.7 0 9.89 1.15 15.58 3.44 5.69 2.29 9.38 3.44 11.08 3.44 1.39 0 5.34-1.25 11.87-3.74 6.53-2.49 12.08-3.63 16.65-3.44 12.63.65 22.95 5.44 30.98 14.38-11.09 6.75-16.53 16.1-16.33 28.05.2 9.58 3.82 17.65 10.87 24.2 7.05 6.56 15.34 10.23 24.87 11.01-2.29 6.96-5.13 14.37-8.52 22.24zM119.22 31.84c0-7.39 2.66-14.38 7.98-20.97 5.32-6.59 11.87-10.87 19.65-12.87.21 1.09.32 2.18.32 3.27 0 7.39-2.77 14.59-8.31 21.61-5.54 7.02-12.18 11.21-19.92 12.56-.21-1.2-.32-2.3-.32-3.6z" />
    </svg>
  );
}
