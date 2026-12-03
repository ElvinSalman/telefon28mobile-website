param([string]$Pattern='upgrade real local',[switch]$SkipBuild,[switch]$UI)
$ErrorActionPreference='Stop'
$ErrorActionPreference='Continue'
$lines = npx.cmd --yes supabase@2.109.1 status -o env 2>$null
$statusExit=$LASTEXITCODE
$ErrorActionPreference='Stop'
if($statusExit -ne 0){throw 'Local Supabase status failed'}
foreach($line in $lines){if($line -match '^([A-Z_]+)="([^"]*)"$'){switch($matches[1]){'API_URL'{$env:NEXT_PUBLIC_SUPABASE_URL=$matches[2]}'ANON_KEY'{$env:NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$matches[2]}'SERVICE_ROLE_KEY'{$env:SUPABASE_SECRET_KEY=$matches[2]}}}}
if($env:NEXT_PUBLIC_SUPABASE_URL -ne 'http://127.0.0.1:55321'){throw 'Isolated local database required'}
$env:NEXT_PUBLIC_SITE_URL='http://127.0.0.1:3028';$env:CI='1'
if($UI){node scripts/test-upgrade-ui.mjs;exit $LASTEXITCODE}
if(!$SkipBuild){npm.cmd run build
if($LASTEXITCODE -ne 0){exit $LASTEXITCODE}}
node node_modules/@playwright/test/cli.js test tests/owner.spec.ts --grep $Pattern --workers=1 --reporter=line
exit $LASTEXITCODE
