'use client'
 
import { useEffect } from 'react'
 
export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])
 
  return (
    <div>
      <h2>{error.message}</h2>
      <button
        onClick={
          () => retry()
        }
      >
        Try again
      </button>
    </div>
  )
}