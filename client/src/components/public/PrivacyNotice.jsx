import { Link } from 'react-router-dom'

// Small, reusable data-privacy notice for forms that collect personal information.
export default function PrivacyNotice({ className = '' }) {
  return (
    <p className={`m-0 text-xs leading-relaxed text-fg-subtle ${className}`}>
      By submitting, you agree that your personal data will be processed in accordance with our{' '}
      <Link to="/privacy" className="font-semibold text-primary hover:underline">
        Data Privacy Notice
      </Link>
      .
    </p>
  )
}
EOF