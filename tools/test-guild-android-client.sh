#!/usr/bin/env bash
# JDK 21+, Node 24+, openssl, and an org.json JAR for the host JVM.
set -euo pipefail
jsonjar="$(realpath "${1:?Supply the path to an org.json JAR}")"
cd "$(dirname "$0")/.."
work="$(mktemp -d)"
pid=''
trap 'if [[ -n "$pid" ]]; then kill "$pid" 2>/dev/null || true; fi; rm -rf "$work"' EXIT
mkdir "$work/classes"
base=android-companion/src/com/aster/guild/companion
javac -cp "$jsonjar" -d "$work/classes" "$base"/Guild{Endpoint,Client,Handoff}.java android-companion/test/*.java
classpath="$work/classes:$jsonjar"
java -cp "$classpath" com.aster.guild.companion.GuildEndpointTest
java -cp "$classpath" com.aster.guild.companion.GuildHandoffTest
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -keyout "$work/key" -out "$work/cert" \
  -subj '/CN=desktop.demo.ts.net' -addext 'subjectAltName=DNS:desktop.demo.ts.net' >/dev/null 2>&1
keytool -importcert -noprompt -alias guild-local-fixture -file "$work/cert" -keystore "$work/trust.p12" -storepass changeit >/dev/null 2>&1
printf '127.0.0.1 desktop.demo.ts.net\n' > "$work/hosts"
node android-companion/test/guild-https-fixture.cjs "$work/key" "$work/cert" > "$work/ports" &
pid=$!
for attempt in {1..50}; do [[ -s "$work/ports" ]] && break; sleep 0.1; done
read -r port redirect < "$work/ports"
java -cp "$classpath" -Djdk.net.hosts.file="$work/hosts" -Djavax.net.ssl.trustStore="$work/trust.p12" \
  -Djavax.net.ssl.trustStorePassword=changeit -Dhttps.proxyHost= com.aster.guild.companion.GuildClientTest \
  "https://desktop.demo.ts.net:$port" "https://desktop.demo.ts.net:$redirect"
