import React from 'react';

interface MinistryEmblemProps {
  className?: string;
  alt?: string;
}

export const MinistryEmblem: React.FC<MinistryEmblemProps> = ({
  className = 'w-8 h-8',
  alt = 'شعار وزارة التربية والتعليم – قطاع غزة',
}) => {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={alt}
    >
      <title>{alt}</title>
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="6"
        stroke="#14532D"
        strokeWidth="1.5"
        fill="#FFFFFF"
      />
      {/* Open Book Geometry */}
      <path
        d="M20 13.5C17.2 12 13.4 11.6 10.5 12.2V25.5C13.4 24.9 17.2 25.3 20 26.8C22.8 25.3 26.6 24.9 29.5 25.5V12.2C26.6 11.6 22.8 12 20 13.5Z"
        stroke="#14532D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M20 13.5V26.8" stroke="#14532D" strokeWidth="1.4" />
      {/* Subtle Architectural Accent Arc */}
      <path
        d="M12.5 29.8C15.2 31.2 17.6 31.8 20 31.8C22.4 31.8 24.8 31.2 27.5 29.8"
        stroke="#78350F"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="20" cy="8.5" r="1.5" fill="#78350F" />
    </svg>
  );
};
