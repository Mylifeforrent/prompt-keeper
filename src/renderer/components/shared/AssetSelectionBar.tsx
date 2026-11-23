import { Button } from '../ui/primitives'
import { Icon } from '../../lib/icons'

export function AssetSelectionBar({
  selectedCount,
  totalCount,
  canRename,
  busy,
  onSelectAll,
  onClear,
  onRename,
  onMove,
}: {
  selectedCount: number
  totalCount: number
  canRename: boolean
  busy?: boolean
  onSelectAll: () => void
  onClear: () => void
  onRename: () => void
  onMove: () => void
}) {
  if (selectedCount === 0) return null
  return (
    <div
      role="toolbar"
      aria-label="Selected asset actions"
      className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-primary/20 bg-primary-soft/35 px-3 py-1.5 text-[11px]"
    >
      <span className="flex items-center gap-1 font-medium text-foreground">
        <Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.5} />
        <span className="tabular">{selectedCount}</span>
        selected
      </span>
      <span className="hidden text-muted-foreground sm:inline">Drag onto a folder to move</span>
      <div className="ml-auto flex flex-wrap items-center gap-1">
        {selectedCount < totalCount && (
          <Button
            size="sm"
            variant="ghost"
            className="h-6 px-1.5 text-[11px]"
            onClick={onSelectAll}
            disabled={busy}
          >
            Select all
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          className="h-6 px-1.5 text-[11px]"
          onClick={onRename}
          disabled={busy || !canRename}
          title={canRename ? 'Rename the selected asset file' : 'Select exactly one asset to rename it'}
        >
          <Icon name="pencil" className="h-3 w-3" />
          Rename
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="h-6 px-1.5 text-[11px]"
          onClick={onMove}
          disabled={busy}
        >
          <Icon name="folder" className="h-3 w-3" />
          Move to…
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-6 px-1.5 text-[11px]"
          onClick={onClear}
          disabled={busy}
        >
          Clear
        </Button>
      </div>
    </div>
  )
}
