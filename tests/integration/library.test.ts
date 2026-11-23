import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AppContext } from '../../src/main/context'
import { BlobStore } from '../../src/main/adapters/blobStore'
import type { SecretOwnerType, SecretStore } from '../../src/main/adapters/secrets'
import { openDatabase, type Db } from '../../src/main/db/database'
import { EventBus } from '../../src/main/events'
import { Logger } from '../../src/main/logger'
import { OperationManager } from '../../src/main/operations'
import { resolveAppPaths, type AppPaths } from '../../src/main/paths'
import { AssetStore } from '../../src/main/services/assetStore'
import { AuditService } from '../../src/main/services/auditService'
import { createContractService } from '../../src/main/services/instructionContracts'
import { createLibraryService } from '../../src/main/services/library'
import { createPromptService } from '../../src/main/services/prompts'
import { createSkillService } from '../../src/main/services/skills'

class MemorySecrets implements SecretStore {
  private values = new Map<string, string>()
  available(): boolean {
    return true
  }
  reason(): string | undefined {
    return undefined
  }
  set(ownerType: SecretOwnerType, ownerId: string, key: string, value: string): void {
    this.values.set(`${ownerType}:${ownerId}:${key}`, value)
  }
  get(ownerType: SecretOwnerType, ownerId: string, key: string): string | null {
    return this.values.get(`${ownerType}:${ownerId}:${key}`) ?? null
  }
  has(ownerType: SecretOwnerType, ownerId: string, key: string): boolean {
    return this.values.has(`${ownerType}:${ownerId}:${key}`)
  }
  listKeys(ownerType: SecretOwnerType, ownerId: string): string[] {
    return [...this.values.keys()]
      .filter((entry) => entry.startsWith(`${ownerType}:${ownerId}:`))
      .map((entry) => entry.split(':')[2])
  }
  delete(ownerType: SecretOwnerType, ownerId: string, key: string): void {
    this.values.delete(`${ownerType}:${ownerId}:${key}`)
  }
  deleteOwner(ownerType: SecretOwnerType, ownerId: string): void {
    for (const key of this.listKeys(ownerType, ownerId)) this.delete(ownerType, ownerId, key)
  }
}

describe('library file operations', () => {
  let root: string
  let paths: AppPaths
  let db: Db
  let ctx: AppContext
  let prompts: ReturnType<typeof createPromptService>
  let contracts: ReturnType<typeof createContractService>
  let skills: ReturnType<typeof createSkillService>
  let library: ReturnType<typeof createLibraryService>

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'pk-library-'))
    paths = resolveAppPaths(root)
    db = openDatabase(paths)
    const blobs = new BlobStore(paths.blobs)
    const events = new EventBus()
    ctx = {
      db,
      paths,
      blobs,
      assets: new AssetStore(db, blobs, paths),
      secrets: new MemorySecrets(),
      events,
      operations: new OperationManager(db, events),
      audit: new AuditService(db),
      logger: new Logger(paths.logs),
      platform: 'darwin',
      appVersion: 'test',
      buildId: 'test',
      safeStorageAvailable: true,
    }
    prompts = createPromptService(ctx)
    contracts = createContractService(ctx)
    skills = createSkillService(ctx)
    library = createLibraryService(ctx, { prompts, contracts, skills })
  })

  afterEach(() => {
    db.close()
    rmSync(root, { recursive: true, force: true })
  })

  it('moves prompts, contracts, and skills and reports failures per item', async () => {
    const prompt = await prompts.create({
      title: 'Review Helper',
      folder: 'engineering',
      systemPrompt: 'Review {{file}}.',
    })
    const contract = await contracts.create({
      title: 'House Rules',
      folder: 'engineering',
      scope: 'project',
      activation: { mode: 'always', globs: [] },
      targetIds: [],
      body: 'Always state assumptions.',
    })
    const skill = await skills.create({
      title: 'Release Notes',
      folder: 'engineering',
      files: [{ path: 'SKILL.md', content: '# Release Notes' }],
    })

    const result = await library.move({
      ids: [prompt.id, contract.id, skill.id, 'ast_missing'],
      folder: 'writing/notes',
    })

    expect(result.moved.map((item) => item.id)).toEqual([prompt.id, contract.id, skill.id])
    expect(result.skipped).toEqual([])
    expect(result.failed).toHaveLength(1)
    expect(result.failed[0]).toMatchObject({ id: 'ast_missing', code: 'NOT_FOUND' })

    const movedPrompt = await prompts.get(prompt.id)
    expect(movedPrompt.folder).toBe('writing/notes')
    expect(movedPrompt.slug).toBe(prompt.slug)
    expect(movedPrompt.currentVersion).toBe(2)

    const movedContract = await contracts.get(contract.id)
    expect(movedContract.folder).toBe('writing/notes')
    expect(movedContract.currentVersion).toBe(2)

    const movedSkill = await skills.get(skill.id)
    expect(movedSkill.folder).toBe('writing/notes')
    expect(movedSkill.currentVersion).toBe(1)
  })

  it('skips assets that already live in the destination folder', async () => {
    const prompt = await prompts.create({
      title: 'Unchanged',
      folder: 'engineering',
      systemPrompt: 'Body',
    })

    const result = await library.move({ ids: [prompt.id], folder: 'engineering' })

    expect(result.moved).toEqual([])
    expect(result.skipped).toEqual([prompt.id])
    expect((await prompts.get(prompt.id)).currentVersion).toBe(1)
  })

  it('renames the repository file without renaming the title', async () => {
    const prompt = await prompts.create({
      title: 'Review Helper',
      folder: 'engineering',
      systemPrompt: 'Original body',
    })

    const renamed = await library.rename({
      id: prompt.id,
      title: prompt.title,
      slug: 'custom-file-name',
      expectedRevisionId: prompt.currentRevisionId,
    })

    expect(renamed.asset.slug).toBe('custom-file-name')
    expect(renamed.asset.repoPath).toBe('prompts/engineering/custom-file-name.prompt.md')
    expect(renamed.asset.currentRevisionId).not.toBe(prompt.currentRevisionId)

    const detail = await prompts.get(prompt.id)
    expect(detail.title).toBe('Review Helper')

    await prompts.update({
      id: prompt.id,
      expectedRevisionId: detail.currentRevisionId,
      systemPrompt: 'Updated body',
    })
    expect((await prompts.get(prompt.id)).slug).toBe('custom-file-name')
  })

  it('rejects a rename based on a stale revision', async () => {
    const prompt = await prompts.create({
      title: 'Review Helper',
      folder: 'engineering',
      systemPrompt: 'Original body',
    })

    await expect(
      library.rename({
        id: prompt.id,
        title: prompt.title,
        slug: 'renamed',
        expectedRevisionId: 'rev_missing',
      }),
    ).rejects.toMatchObject({ code: 'REVISION_CONFLICT' })
  })
})
