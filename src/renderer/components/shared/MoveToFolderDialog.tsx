import { useEffect, useState } from 'react'
import { normalizeFolder, validateFolder } from '../../../shared/domain/folders'
import { Button, Input } from '../ui/primitives'
import { Modal } from '../ui/modal'
import { Icon } from '../../lib/icons'
import { cn } from '../../lib/cn'

export function MoveToFolderDialog({
  open,
  count,
  currentFolder,
  folders,
  pending,
  error,
  onClose,
  onMove,
}: {
  open: boolean
  count: number
  currentFolder: string | null
  folders: string[]
  pending: boolean
  error: string | null
  onClose: () => void
  onMove: (folder: string) => void
}) {
  const [folder, setFolder] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!open) return
    setFolder(currentFolder ?? '')
    setQuery('')
  }, [open, currentFolder])

  const normalized = normalizeFolder(folder)
  const folderError = validateFolder(normalized)
  // A mixed selection reports no common folder, so every destination is allowed.
  const unchanged = currentFolder !== null && normalized === currentFolder
  const filtered = folders.filter((option) =>
    query.trim() ? option.toLowerCase().includes(query.trim().toLowerCase()) : true,
  )

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Move ${count} asset${count === 1 ? '' : 's'}`}
      subtitle="Choose a destination folder. Dropping assets onto a folder in the tree does the same thing."
      width="max-w-md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={pending || !!folderError || unchanged || count === 0}
            onClick={() => onMove(normalized)}
          >
            <Icon name="folder" className="h-3.5 w-3.5" />
            {pending ? 'Moving…' : `Move to ${normalized || 'Unfiled'}`}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div>
          <label
            htmlFor="move-folder-input"
            className="mb-1 block text-xs font-medium text-muted-foreground"
          >
            Destination folder
          </label>
          <Input
            id="move-folder-input"
            className="font-mono text-xs"
            value={folder}
            onChange={(event) => setFolder(event.target.value)}
            placeholder="e.g. engineering/frontend"
            aria-invalid={folderError ? 'true' : undefined}
          />
          <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
            Use <code className="rounded bg-muted px-1">/</code> for nested directories; leave empty
            for the root folder. A new folder appears in the repository on the next push.
          </p>
          {folderError && <p className="mt-1 text-[11px] text-danger">{folderError}</p>}
        </div>

        <div className="rounded-lg border border-border">
          <div className="border-b border-border/60 px-2.5 py-2">
            <div className="relative">
              <Icon
                name="search"
                className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                aria-label="Filter folders"
                className="h-7 pl-7 text-xs"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter folders…"
              />
            </div>
          </div>
          <div className="max-h-[220px] overflow-y-auto p-1.5">
            <button
              type="button"
              onClick={() => setFolder('')}
              className={cn(
                'flex w-full cursor-pointer items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs transition-colors',
                normalized === ''
                  ? 'bg-primary-soft font-medium text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icon name="grid" className="h-3.5 w-3.5" />
              Unfiled (root)
            </button>
            {filtered.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setFolder(option)}
                className={cn(
                  'flex w-full cursor-pointer items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs transition-colors',
                  normalized === option
                    ? 'bg-primary-soft font-medium text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon name="folder" className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate font-mono">{option}</span>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="px-2 py-2 text-[11px] text-muted-foreground">
                No existing folder matches. The path above can create a new one.
              </p>
            )}
          </div>
        </div>

        <p className="flex items-start gap-1.5 rounded-lg border border-info/25 bg-info-soft px-3 py-2 text-[11px] leading-5 text-info">
          <Icon name="info" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Pending sync changes are updated with the new path. Nothing is pushed and no Agent
            directory is written until you confirm it in Sync.
          </span>
        </p>

        {error && (
          <p className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-[11px] leading-5 text-danger">
            {error}
          </p>
        )}
      </div>
    </Modal>
  )
}
