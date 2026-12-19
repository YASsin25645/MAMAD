import React from 'react';
import type { ExternalAppId, ProviderId } from '../types';

export const MidadLogo: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <img
    src="/icon.svg"
    alt="شعار مداد"
    referrerPolicy="no-referrer"
    className={`${className} rounded-lg object-cover shrink-0`}
  />
);

export const AppGlyph: React.FC<{ id: ExternalAppId | ProviderId; className?: string }> = ({
  id,
  className = 'h-5 w-5',
}) => {
  switch (id) {
    case 'gemini':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2.5C12.8 7.8 16.2 11.2 21.5 12C16.2 12.8 12.8 16.2 12 21.5C11.2 16.2 7.8 12.8 2.5 12C7.8 11.2 11.2 7.8 12 2.5Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'chatgpt':
    case 'openai':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" />
          <path d="M12 4.5V19.5M4.5 12H19.5" strokeLinecap="round" opacity="0.55" />
          <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'claude':
    case 'anthropic':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
          <path d="M12 3.5V20.5M4.6 7.8L19.4 16.2M19.4 7.8L4.6 16.2" />
        </svg>
      );
    case 'deepseek':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 13C4 8.5 7.6 5 12 5C16.4 5 20 8.5 20 13C20 16 17.8 18.5 15 19L12 16.5L9 19C6.2 18.5 4 16 4 13Z" />
          <circle cx="9.5" cy="11.5" r="1.1" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="11.5" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'perplexity':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3V21M6 7L12 11L18 7M6 7V15L12 19L18 15V7M6 11H18" />
        </svg>
      );
    case 'copilot':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8.5 6.5C11 4.5 15.5 5 17 8.5C18.5 12 17 17.5 12.5 18.5C8 19.5 5 16.5 5.5 12.5C6 9.5 7 7.7 8.5 6.5Z" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="4" />
          <path d="M8 12H16M12 8V16" strokeLinecap="round" />
        </svg>
      );
  }
};
