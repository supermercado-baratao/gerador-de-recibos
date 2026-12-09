/// <reference types="vite/client" />

interface Window {
  // Configuração lida na inicialização do container (public/config.js)
  __CONFIG__?: Partial<Record<string, string>>
}
