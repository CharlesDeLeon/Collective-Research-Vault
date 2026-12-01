import { Link } from 'react-router-dom'
import PublicShell from '../../components/public/PublicShell'
import StatePanel from '../../components/public/StatePanel'

export default function Privacy() {
  return (
    <PublicShell>
      <StatePanel title="Data Privacy Notice">
        <div className="space-y-4 text-sm leading-relaxed text-fg/85">
          <p>
            CORE-V ("we") collects and processes personal information you provide when using this
            research vault, including your name, email address, institution, and any information you
            submit with access requests, registrations, or forum posts.
          </p>
          <p>
            <strong>Purpose.</strong> Data is collected to verify identity, process access requests to
            published research, manage research groups and submissions, and communicate with you about
            your requests.
          </p>
          <p>
            <strong>Sharing.</strong> Request details (name, email, institution, purpose) are shared
            with the paper's adviser and authors solely to evaluate your access request. We do not sell
            your data.
          </p>
          <p>
            <strong>Retention.</strong> Records are retained for as long as needed to operate the
            service and meet institutional requirements.
          </p>
          <p>
            <strong>Your rights.</strong> You may request access to, correction of, or deletion of your
            personal data by contacting your system administrator.
          </p>
          <p className="text-xs text-fg-subtle">
            Last updated: December 2026.
          </p>
        </div>
        <div className="mt-6">
          <Link to="/gallery" className="text-sm font-semibold text-primary hover:underline">
            Back to gallery
          </Link>
        </div>
      </StatePanel>
    </PublicShell>
  )
}
EOF