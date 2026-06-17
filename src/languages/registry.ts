import elKoine from "./config/el-koine";
import elModern from "./config/el-modern";
import type { LanguageConfig } from "./config/types";

const registry: Record<string, LanguageConfig> = {
  "el-koine": elKoine,
  "el-modern": elModern,
};

export function getLanguageConfig(code: string): LanguageConfig | undefined {
  return registry[code];
}

export function getAllLanguages(): LanguageConfig[] {
  return Object.values(registry);
}

export function getActiveLanguageCodes(): string[] {
  return Object.keys(registry);
}

export type { LanguageConfig };
