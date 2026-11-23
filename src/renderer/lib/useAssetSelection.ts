import { useCallback, useEffect, useMemo, useState } from 'react'
import type { MouseEvent } from 'react'

export interface SelectionClickModifiers {
  metaKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
}

/**
 * File-manager style selection for a single asset list.
 *
 * A plain click selects one asset, Cmd/Ctrl-click toggles one asset, and
 * Shift-click extends from the anchor. The ordered IDs are the current page;
 * range selection never reaches hidden items.
 */
export function useAssetSelection(orderedIds: string[]) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())
  const [anchorId, setAnchorId] = useState<string | null>(null)
  const orderKey = orderedIds.join('\u0000')

  useEffect(() => {
    const available = new Set(orderedIds)
    setSelectedIds((current) => {
      const next = new Set([...current].filter((id) => available.has(id)))
      return next.size === current.size ? current : next
    })
    setAnchorId((current) => (current && available.has(current) ? current : null))
    // orderKey is the stable signature of orderedIds for this effect.
  }, [orderKey])

  const clear = useCallback(() => {
    setSelectedIds(new Set())
    setAnchorId(null)
  }, [])

  const selectOnly = useCallback((id: string) => {
    setSelectedIds(new Set([id]))
    setAnchorId(id)
  }, [])

  const selectAll = useCallback(() => {
    setSelectedIds(new Set(orderedIds))
    setAnchorId(orderedIds[0] ?? null)
  }, [orderedIds])

  const handleClick = useCallback(
    (id: string, modifiers: SelectionClickModifiers) => {
      if (modifiers.shiftKey && anchorId) {
        const from = orderedIds.indexOf(anchorId)
        const to = orderedIds.indexOf(id)
        if (from !== -1 && to !== -1) {
          const start = Math.min(from, to)
          const end = Math.max(from, to)
          setSelectedIds(new Set(orderedIds.slice(start, end + 1)))
          return
        }
      }
      if (modifiers.metaKey || modifiers.ctrlKey) {
        setSelectedIds((current) => {
          const next = new Set(current)
          if (next.has(id)) next.delete(id)
          else next.add(id)
          return next
        })
        setAnchorId(id)
        return
      }
      setSelectedIds(new Set([id]))
      setAnchorId(id)
    },
    [anchorId, orderedIds],
  )

  const dragIdsFor = useCallback(
    (id: string): string[] => {
      if (selectedIds.has(id)) return [...selectedIds]
      return [id]
    },
    [selectedIds],
  )

  return useMemo(
    () => ({
      selectedIds,
      selectedCount: selectedIds.size,
      anchorId,
      handleClick,
      clear,
      selectOnly,
      selectAll,
      dragIdsFor,
    }),
    [anchorId, clear, dragIdsFor, handleClick, selectAll, selectOnly, selectedIds],
  )
}

export function clickModifiers(event: MouseEvent): SelectionClickModifiers {
  return {
    metaKey: event.metaKey,
    ctrlKey: event.ctrlKey,
    shiftKey: event.shiftKey,
  }
}
