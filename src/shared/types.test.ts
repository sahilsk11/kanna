import { describe, expect, test } from "bun:test"
import {
  CODEX_REASONING_OPTIONS,
  DEFAULT_OPENCODE_MODEL,
  getProviderCatalog,
  deriveClaudeModelLabel,
  normalizeClaudeModelId,
  normalizeCodexModelId,
  normalizeOpenCodeModelId,
  supportsClaudeMaxReasoningEffort,
} from "./types"

describe("shared model normalization", () => {
  test("derives fallback Claude model labels from model ids", () => {
    expect(deriveClaudeModelLabel("fable")).toBe("Fable")
    expect(deriveClaudeModelLabel("claude-opus-4-8")).toBe("Opus")
    expect(deriveClaudeModelLabel("claude-haiku-4-5-20251001")).toBe("Haiku")
  })

  test("normalizes Claude aliases via the provider catalog", () => {
    expect(normalizeClaudeModelId("fable")).toBe("fable")
    expect(normalizeClaudeModelId("opus")).toBe("claude-opus-4-8")
    expect(normalizeClaudeModelId("sonnet")).toBe("claude-sonnet-4-6")
    expect(normalizeClaudeModelId("haiku")).toBe("claude-haiku-4-5-20251001")
  })

  test("normalizes legacy Codex aliases and defaults to the latest catalog model", () => {
    expect(normalizeCodexModelId()).toBe("gpt-5.5")
    expect(normalizeCodexModelId("gpt-5.6-sol")).toBe("gpt-5.6-sol")
    expect(normalizeCodexModelId("gpt-5.6-terra")).toBe("gpt-5.6-terra")
    expect(normalizeCodexModelId("gpt-5.6-luna")).toBe("gpt-5.6-luna")
    expect(normalizeCodexModelId("gpt-5-codex")).toBe("gpt-5.3-codex")
  })

  test("lists GPT-5.6 Codex models before older catalog entries", () => {
    expect(getProviderCatalog("codex").models.slice(0, 3).map((model) => model.id)).toEqual([
      "gpt-5.6-sol",
      "gpt-5.6-terra",
      "gpt-5.6-luna",
    ])
    expect(CODEX_REASONING_OPTIONS.map((option) => option.id)).toContain("max")
  })

  test("normalizes OpenCode defaults while preserving model ids from discovery", () => {
    expect(normalizeOpenCodeModelId()).toBe(DEFAULT_OPENCODE_MODEL)
    expect(normalizeOpenCodeModelId("default")).toBe(DEFAULT_OPENCODE_MODEL)
    expect(normalizeOpenCodeModelId("opencode/kimi-k2.5")).toBe("opencode/kimi-k2.5")
  })

  test("uses declarative metadata for Claude max-effort support", () => {
    expect(supportsClaudeMaxReasoningEffort("claude-opus-4-8")).toBe(true)
    expect(supportsClaudeMaxReasoningEffort("opus")).toBe(true)
    expect(supportsClaudeMaxReasoningEffort("fable")).toBe(false)
    expect(supportsClaudeMaxReasoningEffort("claude-sonnet-4-6")).toBe(false)
  })
})
