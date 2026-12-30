import React from 'react'

export const LinkedinMiniIcon: React.FC<{ className?: string }> = ({
  className,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zm-11 6H5.5v9H8V9zm-1.25-4a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9zM18.5 13.4c0-2.5-1.3-3.7-3.1-3.7-1.4 0-2 .8-2.4 1.3V9h-2.5v9H13v-4.7c0-1.2.2-2.4 1.7-2.4s1.3 1.4 1.3 2.5V18h2.5v-4.6z" />
  </svg>
)

export const IndeedMiniIcon: React.FC<{ className?: string }> = ({
  className,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <circle cx="13.5" cy="5.5" r="2.2" />
    <path d="M11.6 9.8h3.2v10.2h-3.2V9.8z" />
    <path d="M6.4 10.6c2.2-2.9 5.6-4.3 9.2-3.9-2.8.8-5.1 2.6-6.6 5.1-.6 1-.9 1.9-1.1 2.6-.3-.9-.5-2.1-1.5-3.8z" />
  </svg>
)
