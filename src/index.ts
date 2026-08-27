import type { Context } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import { resolveModelReasoning, formatThinkingPayload } from './catalog.ts'
import type { ProviderThinkingProfile, ModelThinkingConfig, ThinkingLevel } from './types.ts'

export * from './types.ts'
export * from './catalog.ts'

export const name = 'dsh-plugin-model-thinking'

export interface Config {
  providers?: Record<string, ProviderThinkingProfile>
}

export const Config: Schema<Config> = Schema.object({
  providers: Schema.dict(
    Schema.object({
      displayName: Schema.string(),
      api: Schema.string().default('openai-completions'),
      baseURL: Schema.string(),
      apiKeyEnv: Schema.string(),
      defaultReasoning: Schema.union([
        'off',
        'minimal',
        'low',
        'medium',
        'high',
        'xhigh',
        'max',
      ]),
      models: Schema.array(
        Schema.object({
          id: Schema.string().required(),
          name: Schema.string(),
          contextWindow: Schema.number(),
          maxTokens: Schema.number(),
          reasoningEfforts: Schema.any(),
          compat: Schema.object({
            thinkingFormat: Schema.string(),
            supportsDeveloperRole: Schema.boolean(),
          }).loose(),
        }),
      ),
    }),
  ),
})

/**
 * Applies the Model Thinking plugin to the Cordis context.
 *
 * @param ctx - Cordis lifecycle context
 * @param config - Plugin configuration
 */
export function apply(ctx: Context, config: Config = {}) {
  const providers = config.providers ?? {}

  // Cache resolved metadata for quick lookups
  const modelMetadataRegistry = new Map<string, ReturnType<typeof resolveModelReasoning>>()

  for (const [providerId, providerProfile] of Object.entries(providers)) {
    const api = providerProfile.api ?? 'openai-completions'
    const models = providerProfile.models ?? []

    for (const model of models) {
      const key = `${providerId}:${model.id}`
      try {
        const metadata = resolveModelReasoning(providerId, model, api)
        modelMetadataRegistry.set(key, metadata)
      } catch (err) {
        ctx.logger('model-thinking').warn(`Failed to resolve reasoning for ${key}:`, err)
      }
    }
  }

  // Expose helper API on context effect
  ctx.effect(() => {
    return () => {
      modelMetadataRegistry.clear()
    }
  })

  // Hook into LLM request pipeline if available
  ctx.on('before-send' as any, (session: any) => {
    // Intercept outbound options if present
    if (!session || !session.provider || !session.model) return

    const key = `${session.provider}:${session.model}`
    const metadata = modelMetadataRegistry.get(key)
    if (!metadata) return

    const requestedEffort = session.reasoningEffort ?? providers[session.provider]?.defaultReasoning
    const thinkingFormat = providers[session.provider]?.models?.find(m => m.id === session.model)?.compat?.thinkingFormat

    const payloadPatch = formatThinkingPayload(requestedEffort, metadata, thinkingFormat)
    Object.assign(session.requestPayload ?? {}, payloadPatch)
  })
}

export default {
  name,
  Config,
  apply,
}
