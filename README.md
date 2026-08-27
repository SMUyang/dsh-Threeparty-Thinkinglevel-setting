# dsh-Threeparty-Thinkinglevel-setting

DeepSeek Harness (DSH) 专属插件：用于为第三方大模型服务商（OpenAI-compatible、OneAPI/NewAPI、硅基流动、vLLM、Anthropic 等）配置精细化的**思考强度（Reasoning Effort / Thinking Levels）**与协议字段映射。

---

## 核心特性

1. **多档位思考映射**：支持 `off`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max` 等规范档位映射到具体底层 API wire 值。
2. **多方言支持**：内置支持标准 OpenAI 协议（`reasoning_effort`）、DeepSeek 格式（`thinking: { type: "enabled" }`）以及 Anthropic 格式（`budget_tokens`）。
3. **即插即用**：标准 Cordis 插件规范，支持热重载，可直接在 `cordis.yml` 或 `settings.yaml` 中配置。

---

## 安装与配置

### 在 `cordis.yml` 中挂载

```yaml
- id: model-thinking
  name: './plugins/dsh-model-thinking'
  config:
    providers:
      custom-gateway:
        displayName: 自建/聚合网关
        api: openai-completions
        baseURL: https://api.gateway.example.com/v1
        apiKeyEnv: CUSTOM_GATEWAY_API_KEY
        defaultReasoning: high
        models:
          - id: deepseek-r1
            name: DeepSeek R1 (Thinking)
            contextWindow: 65536
            maxTokens: 8192
            compat:
              thinkingFormat: deepseek
            reasoningEfforts:
              off: null
              low: low
              medium: medium
              high: high
              max: ultra

          - id: o3-mini
            name: OpenAI o3-mini
            contextWindow: 128000
            maxTokens: 32768
            reasoningEfforts:
              low: low
              medium: medium
              high: high

          - id: non-thinking-model
            name: Llama 3 70B
            reasoningEfforts: false
```

---

## 字段说明

| 字段名 | 类型 | 说明 |
|---|---|---|
| `defaultReasoning` | `string` | 该 Provider 下所有支持思考模型的默认档位（如 `high`、`medium`） |
| `models[].reasoningEfforts` | `object \| false` | 思考档位映射表，或 `false` 明确禁用思考功能 |
| `models[].compat.thinkingFormat` | `string` | 思考协议方言：`openai`（默认）、`deepseek`、`anthropic` |
