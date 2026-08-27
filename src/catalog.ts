import { THINKING_LEVELS, type ModelThinkingConfig, type ModelReasoningMetadata } from './types.ts'

/**
 * Resolves reasoning configuration for a third-party model into normalized metadata.
 *
 * @param provider - Provider route identifier for error diagnostics
 * @param model - Model thinking configuration entry
 * @param api - Protocol/API format (e.g. 'openai-completions', 'anthropic-messages')
 * @returns Resolved reasoning metadata and wire mapping
 */
export function resolveModelReasoning(
  provider: string,
  model: ModelThinkingConfig,
  api: string = 'openai-completions',
): ModelReasoningMetadata {
  const efforts = model.reasoningEfforts

  // 1. If reasoningEfforts is omitted: default based on protocol
  if (efforts === undefined) {
    if (api === 'openai-completions') {
      return {
        reasoning: true,
        thinkingLevelMap: {
          off: null,
          minimal: 'minimal',
          low: 'low',
          medium: 'medium',
          high: 'high',
          xhigh: 'xhigh',
          max: 'max',
        },
      }
    }
    return {
      reasoning: false,
      thinkingLevelMap: {},
    }
  }

  // 2. Explicitly disabled
  if (efforts === false) {
    return {
      reasoning: false,
      thinkingLevelMap: {},
    }
  }

  // 3. Validation for non-empty object
  if (efforts === null || Object.keys(efforts).length === 0) {
    throw new Error(
      `Provider "${provider}" model "${model.id}" declared an empty reasoningEfforts config. ` +
      `Provide level mappings, set reasoningEfforts: false, or omit the field.`
    )
  }

  // 4. Build thinkingLevelMap
  const thinkingLevelMap: Record<string, string | null> = {}
  for (const level of THINKING_LEVELS) {
    const wire = efforts[level]
    if (wire === undefined) {
      thinkingLevelMap[level] = null
    } else {
      thinkingLevelMap[level] = wire
    }
  }

  return {
    reasoning: true,
    thinkingLevelMap,
  }
}

/**
 * Format outbound request payload according to the specified thinking level and model compat.
 *
 * @param level - Selected canonical level (e.g. 'high', 'off')
 * @param metadata - Resolved model reasoning metadata
 * @param thinkingFormat - Target thinking format dialect
 * @returns Request payload patch for the LLM request
 */
export function formatThinkingPayload(
  level: string | undefined,
  metadata: ModelReasoningMetadata,
  thinkingFormat?: string,
): Record<string, unknown> {
  if (!metadata.reasoning || !level || level === 'off') {
    if (thinkingFormat === 'deepseek') {
      return { thinking: { type: 'disabled' } }
    }
    return {}
  }

  const wireValue = metadata.thinkingLevelMap[level] ?? level

  if (thinkingFormat === 'deepseek') {
    return {
      thinking: { type: 'enabled' },
      reasoning_effort: wireValue,
    }
  }

  if (thinkingFormat === 'anthropic') {
    // Anthropic token budget style or thinking header
    return {
      thinking: {
        type: 'enabled',
        budget_tokens: level === 'low' ? 2048 : level === 'medium' ? 8192 : 16384,
      },
    }
  }

  // Default OpenAI format (reasoning_effort: "low" | "medium" | "high")
  return {
    reasoning_effort: wireValue,
  }
}
