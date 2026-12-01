#!/bin/sh
set -e
DNS=$(awk '/^nameserver/{print $2; exit}' /etc/resolv.conf)
export DNS_RESOLVER="${DNS:-8.8.8.8}"
echo "DNS_RESOLVER=$DNS_RESOLVER"
exec /docker-entrypoint.sh "$@"