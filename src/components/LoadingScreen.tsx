import { LoaderCircle } from 'lucide-react'
import { BrandMark } from './Brand'

export function LoadingScreen({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loading-card">
        <BrandMark size={52} />
        <LoaderCircle className="spin" size={22} aria-hidden="true" />
        <p>{label}</p>
      </div>
    </div>
  )
}
