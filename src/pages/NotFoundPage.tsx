import { CircleDashed } from 'lucide-react'
import { EmptyState } from '../components/EmptyState'
import { Link } from '../lib/router'

export function NotFoundPage() {
  return (
    <div className="page">
      <EmptyState
        icon={<CircleDashed size={26} aria-hidden="true" />}
        title="This page is not on the map"
        description="The link may be old, or the page may not exist. The playbook is a good place to pick the thread back up."
        action={
          <Link to="/app" className="btn btn--primary btn--md">
            Back to overview
          </Link>
        }
      />
    </div>
  )
}
