import type { AssetKind } from '../../shared/contracts'
import type { DragEvent } from 'react'

export const ASSET_DRAG_MIME = 'application/x-prompt-keeper-assets'

export interface AssetDragPayload {
  ids: string[]
  kind: AssetKind
}

const KIND_VALUES: AssetKind[] = ['prompt', 'contract', 'skill', 'mcp']

function isAssetKind(value: unknown): value is AssetKind {
  return typeof value === 'string' && KIND_VALUES.includes(value as AssetKind)
}

export function setAssetDragData(event: DragEvent, payload: AssetDragPayload): void {
  event.dataTransfer.setData(ASSET_DRAG_MIME, JSON.stringify(payload))
  event.dataTransfer.effectAllowed = 'move'
}

export function hasAssetDragData(event: DragEvent): boolean {
  return Array.from(event.dataTransfer.types).includes(ASSET_DRAG_MIME)
}

export function readAssetDragData(event: DragEvent): AssetDragPayload | null {
  const raw = event.dataTransfer.getData(ASSET_DRAG_MIME)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<AssetDragPayload>
    if (!isAssetKind(parsed.kind) || !Array.isArray(parsed.ids)) return null
    const ids = parsed.ids
      .filter((id): id is string => typeof id === 'string')
      .map((id) => id.trim())
      .filter(Boolean)
    if (!ids.length) return null
    return { ids: [...new Set(ids)], kind: parsed.kind }
  } catch {
    return null
  }
}
