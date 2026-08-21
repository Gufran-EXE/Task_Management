import { Label } from '@/types'

interface TagChipProps {
  label: Label
  onRemove?: () => void
  small?: boolean
}

export default function TagChip({ label, onRemove, small = false }: TagChipProps) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ backgroundColor: label.color + '22', color: label.color }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: label.color }}
      />
      {label.name}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-0.5 hover:opacity-70 transition-opacity text-inherit"
          aria-label={`Remove ${label.name}`}
        >
          ×
        </button>
      )}
    </span>
  )
}
