/**
 * Standard reasoning/thinking levels supported across providers.
 */
export const THINKING_LEVELS = [
  'off',
  'minimal',
  'low',
  'medium',
  'high',
  'xhigh',
  'max',
] as const

export type ThinkingLevel = typeof THINKING_LEVELS[number]

/**
 * Mapping of canonical thinking level to backend provider wire spelling.
 * e.g. { off: null, low: "low", high: "high", max: "ultra" }
 */
export type ReasoningEffortMap = {
  [K in ThinkingLevel]?: string | null
}

export interface ModelThinkingConfig {
  id: string
  name?: string
  contextWindow?: number
  maxTokens?: number
  /**
   * - `false`: Explicitly disable reasoning/thinking for this model.
   * - `ReasoningEffortMap`: Custom map of offered levels to protocol wire values.
   * - `undefined`: Default behavior (openai-completions defaults to all levels).
   */
  reasoningEfforts?: false | ReasoningEffortMap
  compat?: {
    thinkingFormat?: 'openai' | 'deepseek' | 'anthropic' | string
    supportsDeveloperRole?: boolean
    [key: string]: unknown
  }
}

export interface ProviderThinkingProfile {
  displayName?: string
  api?: string
  baseURL?: string
  apiKeyEnv?: string
  defaultReasoning?: ThinkingLevel
  models?: ModelThinkingConfig[]
}

export interface ModelReasoningMetadata {
  reasoning: boolean
  thinkingLevelMap: Record<string, string | null>
}
