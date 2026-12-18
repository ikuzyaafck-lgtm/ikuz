set -e
node run.cjs "$1" && if [ "$1" = K ]; then bash encode3.sh K; else bash encode.sh "$1"; fi
