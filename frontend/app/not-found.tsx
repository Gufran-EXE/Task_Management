import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl accent-bg flex items-center justify-center mx-auto mb-6 shadow-lg">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path d="M16 4L28 26H4L16 4Z" fill="white" fillOpacity="0.9" />
          </svg>
        </div>
        <h1 className="text-6xl font-bold text-gray-900 dark:text-white mb-2">404</h1>
        <p className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-1">Page not found</p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          href="/tasks"
          className="inline-flex items-center gap-2 px-6 py-2.5 accent-bg rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm"
        >
          Go to Tasks
        </Link>
      </div>
    </div>
  )
}
