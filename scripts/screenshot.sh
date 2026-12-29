#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."
mkdir -p docs/screenshots
P=$(mktemp -d)
shot(){ google-chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars --virtual-time-budget=7000 --user-data-dir="$P" --window-size=$2 --screenshot="docs/screenshots/$1.png" "$3" 2>/dev/null; }
shot 01-landing 1440,950 "http://localhost:3000/"
shot 02-login 1440,950 "http://localhost:3000/login"
shot 03-dashboard 1440,1000 "http://localhost:3000/login/demo/admin"
shot 04-dashboard 1440,1000 "http://localhost:3000/app"
shot 05-fleet 1440,1000 "http://localhost:3000/app/fleet"
shot 06-availability 1440,900 "http://localhost:3000/app/availability"
shot 07-bookings 1440,1000 "http://localhost:3000/app/bookings"
shot 08-customers 1440,1000 "http://localhost:3000/app/customers"
shot 09-contracts 1440,1000 "http://localhost:3000/app/contracts"
shot 10-payments 1440,1000 "http://localhost:3000/app/payments"
shot 11-inspections 1440,1000 "http://localhost:3000/app/inspections"
shot 12-maintenance 1440,1000 "http://localhost:3000/app/maintenance"
shot 13-pricing 1440,1000 "http://localhost:3000/app/pricing"
shot 14-reports 1440,1000 "http://localhost:3000/app/reports"
shot 15-admin 1440,1000 "http://localhost:3000/app/admin"
shot 16-mobile-agent 420,900 "http://localhost:3000/login/demo/agent"
shot 17-mobile-client 420,900 "http://localhost:3000/login/demo/client"
shot r-768 768,1100 "http://localhost:3000/"
shot r-1024 1024,1100 "http://localhost:3000/login/demo/admin"
shot r-1920 1920,1100 "http://localhost:3000/login/demo/admin"
rm -rf "$P"
