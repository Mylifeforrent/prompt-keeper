import type { AssetKind, IpcErrorCode } from './common'

/* ------------------------------------------------------------------ */
/* Library file operations                                             */
/* ------------------------------------------------------------------ */

export interface AssetPathInfo {
  id: string
  kind: AssetKind
  title: string
  slug: string
  folder: string
  /** Repository path for the asset. Skill paths point at the skill directory. */
  repoPath: string
  currentRevisionId: string
}

export interface AssetMoveInput {
  /** Asset IDs selected in the library list. Unknown IDs fail per item. */
  ids: string[]
  folder: string
  requestId?: string
}

export interface AssetMoveFailure {
  id: string
  code: IpcErrorCode
  message: string
}

export interface AssetMoveResult {
  moved: AssetPathInfo[]
  /** Assets already in the destination folder; no revision was created. */
  skipped: string[]
  failed: AssetMoveFailure[]
}

export interface AssetRenameInput {
  id: string
  title: string
  /** File stem without extension. Omit it to derive the stem from the title. */
  slug?: string
  expectedRevisionId?: string
  requestId?: string
}

export interface AssetRenameResult {
  asset: AssetPathInfo
}
