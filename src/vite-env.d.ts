/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ANALYSIS_PROVIDER?: string
  readonly VITE_ANALYSIS_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
