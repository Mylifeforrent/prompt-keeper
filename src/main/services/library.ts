import type {
  AssetMoveFailure,
  AssetMoveInput,
  AssetMoveResult,
  AssetPathInfo,
  AssetRenameInput,
  AssetRenameResult,
} from '../../shared/contracts'
import { AppError, isAppError, validationError } from '../../shared/domain/errors'
import { normalizeFolder, validateFolder } from '../../shared/domain/folders'
import type { AppContext } from '../context'
import type { AssetRecord } from './assetStore'
import type { ContractService, LibraryService, PromptService, SkillService } from './types'

const MAX_BATCH_SIZE = 500

function uniqueIds(value: unknown): string[] {
  if (!Array.isArray(value)) {
    throw validationError('The asset IDs must be a list.', [{ path: 'ids', message: 'Expected a list.' }])
  }
  const ids = value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
  return [...new Set(ids)]
}

function pathInfo(ctx: AppContext, asset: AssetRecord): AssetPathInfo {
  return {
    id: asset.id,
    kind: asset.kind,
    title: asset.title,
    slug: asset.slug,
    folder: asset.folder,
    repoPath: ctx.assets.repoPathFor(asset),
    currentRevisionId: ctx.assets.currentRevision(asset.id).id,
  }
}

function moveFailure(ctx: AppContext, id: string, error: unknown): AssetMoveFailure {
  if (isAppError(error)) return { id, code: error.code, message: error.message }
  ctx.logger.warn('library', 'Move failed unexpectedly', {
    assetId: id,
    message: error instanceof Error ? error.message : String(error),
  })
  return { id, code: 'INTERNAL', message: 'The asset could not be moved.' }
}

export function createLibraryService(
  ctx: AppContext,
  deps: {
    prompts: PromptService
    contracts: ContractService
    skills: SkillService
  },
): LibraryService {
  async function renameAsset(input: AssetRenameInput): Promise<AssetPathInfo> {
    const title = typeof input.title === 'string' ? input.title.trim() : ''
    if (!title) throw validationError('A title is required.', [{ path: 'title', message: 'Required.' }])
    const asset = ctx.assets.getAsset(input.id)
    const expectedRevisionId =
      typeof input.expectedRevisionId === 'string' && input.expectedRevisionId
        ? input.expectedRevisionId
        : ctx.assets.currentRevision(asset.id).id
    const slug = typeof input.slug === 'string' ? input.slug.trim() : undefined

    switch (asset.kind) {
      case 'prompt':
        await deps.prompts.update({
          id: asset.id,
          expectedRevisionId,
          title,
          ...(slug !== undefined ? { slug } : {}),
        })
        break
      case 'contract':
        await deps.contracts.update({
          id: asset.id,
          expectedRevisionId,
          title,
          ...(slug !== undefined ? { slug } : {}),
        })
        break
      case 'skill':
        await deps.skills.update({
          id: asset.id,
          expectedRevisionId,
          title,
          ...(slug !== undefined ? { slug } : {}),
        })
        break
      default:
        throw new AppError('UNSUPPORTED', 'This asset type cannot be renamed in the library.')
    }

    return pathInfo(ctx, ctx.assets.getAsset(asset.id))
  }

  return {
    async move(input: AssetMoveInput): Promise<AssetMoveResult> {
      const ids = uniqueIds(input.ids)
      if (!ids.length) throw validationError('Select at least one asset to move.')
      if (ids.length > MAX_BATCH_SIZE) {
        throw validationError(`Move at most ${MAX_BATCH_SIZE} assets at once.`, [
          { path: 'ids', message: `Received ${ids.length} assets.` },
        ])
      }
      const folder = normalizeFolder(input.folder)
      const folderError = validateFolder(folder)
      if (folderError) {
        throw validationError(folderError, [{ path: 'folder', message: folderError }])
      }

      const result: AssetMoveResult = { moved: [], skipped: [], failed: [] }
      for (const id of ids) {
        let asset: AssetRecord
        try {
          asset = ctx.assets.getAsset(id)
        } catch (error) {
          result.failed.push(moveFailure(ctx, id, error))
          continue
        }
        if (asset.folder === folder) {
          result.skipped.push(id)
          continue
        }
        const expectedRevisionId = ctx.assets.currentRevision(asset.id).id
        try {
          switch (asset.kind) {
            case 'prompt':
              await deps.prompts.update({ id: asset.id, expectedRevisionId, folder })
              break
            case 'contract':
              await deps.contracts.update({ id: asset.id, expectedRevisionId, folder })
              break
            case 'skill':
              await deps.skills.update({ id: asset.id, expectedRevisionId, folder })
              break
            default:
              throw new AppError('UNSUPPORTED', 'This asset type cannot be moved in the library.')
          }
          result.moved.push(pathInfo(ctx, ctx.assets.getAsset(asset.id)))
        } catch (error) {
          result.failed.push(moveFailure(ctx, id, error))
        }
      }
      return result
    },

    async rename(input: AssetRenameInput): Promise<AssetRenameResult> {
      return { asset: await renameAsset(input) }
    },
  }
}
