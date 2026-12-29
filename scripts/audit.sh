#!/usr/bin/env bash
cd "$(dirname "$0")/.."
B=${BASE:-http://localhost:3000}
fail=0
chk(){ code=$(curl -s -o /dev/null -w '%{http_code}' -b "$2" "$B$3"); if [ "$code" = "$1" ]; then echo "ok   $4 -> $code"; else echo "FAIL $4 -> $code (want $1)"; fail=1; fi; }
A=/tmp/cr-a.txt; G=/tmp/cr-g.txt; C=/tmp/cr-c.txt
curl -s -c $A -o /dev/null "$B/login/demo/admin"
curl -s -c $G -o /dev/null "$B/login/demo/agent"
curl -s -c $C -o /dev/null "$B/login/demo/client"
chk 200 /dev/null "/" "anon /"
chk 200 /dev/null "/login" "anon /login"
chk 200 /dev/null "/api/health" "anon /api/health"
chk 302 /dev/null "/app" "anon /app"
chk 302 /dev/null "/m/agent" "anon /m/agent"
for p in /app /app/fleet /app/availability /app/bookings /app/customers /app/contracts /app/payments /app/inspections /app/maintenance /app/pricing /app/reports /app/admin; do chk 200 $A "$p" "admin $p"; done
chk 200 $G "/m/agent" "agent /m/agent"
chk 200 $C "/m/client" "client /m/client"
chk 302 $G "/app" "agent /app"
chk 302 $C "/app" "client /app"
chk 302 $A "/m/agent" "admin /m/agent"
chk 302 $A "/m/client" "admin /m/client"
chk 200 $A "/app/admin" "admin /app/admin"
post(){ code=$(curl -s -o /dev/null -w '%{http_code}' -b "$1" -X POST -d "$3" "$B$2"); if [ "$code" = "302" ]; then echo "ok   POST $2 -> $code"; else echo "FAIL POST $2 -> $code (want 302)"; fail=1; fi; }
post $A "/app/admin" 'brand_name=Car Rent OS&address=test&support_phone=0100&open_hour=08:00&close_hour=22:00'
post $G "/m/agent/handover" 'booking_id=1&km=84500'
post $C "/m/client/extend" 'booking_id=1'
post $C "/m/client/book" ''
chk 200 $A "/app?msg=x" "admin flash"
echo "---"; [ $fail -eq 0 ] && echo "ALL GREEN" || echo "FAILURES PRESENT"
