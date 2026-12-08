#!/bin/bash
# Usage:
#   ./seed.sh                                  # 500 users against http://localhost:8080
#   USERS=300 ./seed.sh
#   BASE_URL=http://localhost:8080 ./seed.sh

BASE_URL="${BASE_URL:-http://localhost:8080}"
USERS="${USERS:-500}"
PLATFORMS=(ios android web)

created=0
existing=0
failed=0

echo "Seeding devices for ${USERS} users at ${BASE_URL} ..."

for i in $(seq 1 "$USERS"); do
    user=$(printf "user_%04d" "$i")
    device_count=$(( (i % 3) + 1 ))   # 1, 2 or 3 devices, deterministic

    for d in $(seq 1 "$device_count"); do
        platform=${PLATFORMS[$(( (i + d) % 3 ))]}
        token="token_${user}_${d}_${platform}"

        status=$(curl -s -o /dev/null -w "%{http_code}" -X POST "${BASE_URL}/devices" \
            -H "Content-Type: application/json" \
            -d "{\"user_id\":\"${user}\",\"token\":\"${token}\",\"platform\":\"${platform}\"}")

        case "$status" in
            2??) created=$((created + 1)) ;;
            409|500) existing=$((existing + 1)) ;;   # token already registered
            *) failed=$((failed + 1)); echo "  ${token}: HTTP ${status}" ;;
        esac
    done
done

echo "Done. created=${created} already_present_or_error=${existing} failed=${failed}"
if [ "$failed" -gt 0 ]; then
    echo "Some requests failed. Is the service running at ${BASE_URL}?"
    exit 1
fi
