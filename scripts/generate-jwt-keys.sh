#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
KEYS_DIR="$ROOT_DIR/.keys"

mkdir -p "$KEYS_DIR"

if [ ! -f "$KEYS_DIR/jwt-private.pem" ]; then
  openssl genrsa -out "$KEYS_DIR/jwt-private.pem" 2048
  openssl rsa -in "$KEYS_DIR/jwt-private.pem" -pubout -out "$KEYS_DIR/jwt-public.pem"
  echo "Generated RSA key pair in $KEYS_DIR"
else
  echo "JWT keys already exist in $KEYS_DIR"
fi
