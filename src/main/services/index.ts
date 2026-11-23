import type { AppContext } from '../context'
import type { Services } from './types'
import { createPromptService } from './prompts'
import { createContractService } from './instructionContracts'
import { createSkillService } from './skills'
import { createLibraryService } from './library'
import { createMcpService } from './mcp'
import { createProjectionService } from './projections'
import { createSyncService } from './sync'
import { createDispatchService } from './dispatch'
import { createSearchService } from './search'
import { createSettingsService } from './settings'
import { createAiService } from './ai'
import { createUpdateService } from './updates'
import { createAppService } from './app'

export function createServices(ctx: AppContext): Services {
  const prompts = createPromptService(ctx)
  const contracts = createContractService(ctx)
  const skills = createSkillService(ctx)
  return {
    app: createAppService(ctx),
    prompts,
    contracts,
    skills,
    library: createLibraryService(ctx, { prompts, contracts, skills }),
    mcp: createMcpService(ctx),
    projections: createProjectionService(ctx),
    sync: createSyncService(ctx),
    dispatch: createDispatchService(ctx),
    search: createSearchService(ctx),
    settings: createSettingsService(ctx),
    ai: createAiService(ctx),
    updates: createUpdateService(ctx),
  }
}

export type { Services } from './types'
