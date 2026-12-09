#!/bin/sh
# Gera o config.js com a configuração do Firebase a partir das variáveis de ambiente,
# para a mesma imagem servir a qualquer projeto. O index.html carrega este arquivo antes do app.
set -eu

out=/usr/share/nginx/html/config.js

json_escape() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g'
}

{
  echo 'window.__CONFIG__ = {'
  for name in VITE_API_KEY VITE_AUTH_DOMAIN VITE_PROJECT_ID VITE_STORAGE_BUCKET \
    VITE_MESSAGING_SENDER_ID VITE_APP_ID VITE_APP_MEASUREMENT_ID; do
    value=$(printenv "$name" || true)
    if [ -n "$value" ]; then
      printf '  "%s": "%s",\n' "$name" "$(json_escape "$value")"
    fi
  done
  echo '}'
} > "$out"

for name in VITE_API_KEY VITE_AUTH_DOMAIN VITE_PROJECT_ID VITE_APP_ID; do
  printenv "$name" > /dev/null || echo "$0: aviso: $name não definida, o login não vai funcionar" >&2
done
