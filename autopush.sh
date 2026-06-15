#!/bin/bash
git add .
if [ -z "$1" ]; then
  read -p "Digite a mensagem do commit: " MSG
else
  MSG="$1"
fi
git commit -m "$MSG"
git push origin main
