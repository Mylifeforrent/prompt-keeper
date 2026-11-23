import { useEffect, useState } from 'react'
import type { AssetKind } from '../../../shared/contracts'
import { normalizeFolder, slugify } from '../../../shared/domain/folders'
import { Button, Input } from '../ui/primitives'
import { Modal } from '../ui/modal'
import { Icon } from '../../lib/icons'

export interface RenamableAsset {
  id: string
  kind: AssetKind
  title: string
  slug: string
  folder: string
  currentRevisionId: string
}

const KIND_ROOT: Record<AssetKind, string> = {
  prompt: 'prompts',
  contract: 'instructions',
  skill: 'skills',
  mcp: 'mcp',
}

export function assetFilePreview(kind: AssetKind, folder: string, slug: string): string {
  const root = KIND_ROOT[kind]
  const base = [root, normalizeFolder(folder), slug].filter(Boolean).join('/')
  if (kind === 'skill') return `${base}/SKILL.md`
  if (kind === 'prompt') return `${base}.prompt.md`
  if (kind === 'contract') return `${base}.contract.md`
  return `${base}.json`
}

export function AssetRenameDialog({
  open,
  asset,
  pending,
  error,
  onClose,
  onSubmit,
}: {
  open: boolean
  asset: RenamableAsset | null
  pending: boolean
  error: string | null
  onClose: () => void
  onSubmit: (input: { title: string; slug: string }) => void
}) {
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)

  useEffect(() => {
    if (!open || !asset) return
    setTitle(asset.title)
    setSlug(asset.slug)
    // A hand-edited or collision-suffixed file name should survive a title edit.
    setSlugTouched(asset.slug !== slugify(asset.title, asset.id))
  }, [asset, open])

  const normalizedSlug = slugify(slug, asset?.id ?? 'asset')
  const preview = asset ? assetFilePreview(asset.kind, asset.folder, normalizedSlug) : ''
  const titleError = title.trim() ? null : 'Title is required.'
  const slugError = slug.trim() ? null : 'File name is required.'
  const unchanged =
    !!asset && title.trim() === asset.title && normalizedSlug === asset.slug

  const changeTitle = (value: string) => {
    setTitle(value)
    if (!slugTouched) setSlug(slugify(value, asset?.id ?? 'asset'))
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Rename asset file"
      subtitle="The display title and the repository file name are separate. Renaming the file changes the path that sync pushes."
      width="max-w-lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={pending || !!titleError || !!slugError || unchanged}
            onClick={() => onSubmit({ title: title.trim(), slug: normalizedSlug })}
          >
            <Icon name="pencil" className="h-3.5 w-3.5" />
            {pending ? 'Renaming…' : 'Rename'}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div>
          <label htmlFor="rename-title" className="mb-1 block text-xs font-medium text-muted-foreground">
            Title
          </label>
          <Input
            id="rename-title"
            value={title}
            onChange={(event) => changeTitle(event.target.value)}
            className="text-sm"
            aria-invalid={titleError ? 'true' : undefined}
          />
          {titleError && <p className="mt-1 text-[11px] text-danger">{titleError}</p>}
        </div>

        <div>
          <label htmlFor="rename-slug" className="mb-1 block text-xs font-medium text-muted-foreground">
            File {asset?.kind === 'skill' ? 'directory' : 'name'}
          </label>
          <Input
            id="rename-slug"
            value={slug}
            onChange={(event) => {
              setSlugTouched(true)
              setSlug(event.target.value)
            }}
            className="font-mono text-xs"
            aria-invalid={slugError ? 'true' : undefined}
          />
          <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
            Lowercase words separated by dashes. The value is normalized when saved.
          </p>
          {slugError && <p className="mt-1 text-[11px] text-danger">{slugError}</p>}
        </div>

        <div className="rounded-lg border border-border bg-muted/35 px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Repository path
          </p>
          <p className="mt-1 break-all font-mono text-[11px] leading-5 text-foreground">{preview}</p>
        </div>

        <p className="flex items-start gap-1.5 rounded-lg border border-info/25 bg-info-soft px-3 py-2 text-[11px] leading-5 text-info">
          <Icon name="info" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            The next push adds the new path and removes the old one. Existing Agent installs and
            projected instruction files are not rewritten automatically.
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
