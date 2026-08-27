# dsh-Threeparty-Thinkinglevel-setting

DeepSeek Harness (DSH) 专属插件：用于为第三方大模型服务商（OpenAI-compatible、OneAPI/NewAPI、硅基流动、vLLM、Anthropic 等）配置精细化的**思考强度（Reasoning Effort / Thinking Levels）**与协议字段映射。

---

## 核心特性

1. **多档位思考映射**：支持 `off`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max` 等规范档位映射到具体底层 API wire 值。
2. **多方言支持**：内置支持标准 OpenAI 协议（`reasoning_effort`）、DeepSeek 格式（`thinking: { type: "enabled" }`）以及 Anthropic 格式（`budget_tokens`）。
3. **即插即用**：标准 Cordis 插件规范，支持热重载，可直接在 `cordis.yml` 或 `settings.yaml` 中配置。

---

## 安装与配置

### 发布版 DSH 安装（无需源码 monorepo）

本插件已去除全部 `workspace:^` 依赖，依赖固定为 npm 发布版本（`@deepseek-ai/cordis ^4.0.1`、`@deepseek-ai/schemastery ^3.18.1`），并携带 `dsh.bundle.patch` 声明，可被发布版 DSH 的 web profile 自动加载。

在 web profile 目录下安装：

```sh
pnpm add dsh-plugin-model-thinking
# 或本地目录 link 安装：
pnpm add file:/path/to/dsh-plugin-model-thinking
```

安装后重启 dsh web，profile 会通过包内 `cordis.patch.yml` 自动挂载 `model-thinking` 插件条目；在 WebUI 设置或 profile 的 settings 文档中按下方示例填写 `providers` 配置即可。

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
