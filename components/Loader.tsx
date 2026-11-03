import React from 'react'

const Loader = ({loaderText}: {loaderText: string}) => {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center px-4 text-center">
        <div className="mb-5 size-8 animate-spin rounded-full border-2 border-border border-t-foreground" />
        <p className="text-sm text-muted-foreground">{loaderText}</p>
      </div>
    </div>
  )
}

export default Loader
