# Starts the game server and the phone web app for local testing. Logs go to %TEMP%.
$root = Split-Path -Parent $PSScriptRoot
$logDir = $env:TEMP

$env:CLIENT_ORIGIN = 'http://localhost:5173'
$env:PORT = '3001'
$env:NODE_ENV = 'development'

Start-Process -FilePath 'node' `
  -ArgumentList 'dist/index.js' `
  -WorkingDirectory (Join-Path $root 'server') `
  -RedirectStandardOutput (Join-Path $logDir 'shisa-server.log') `
  -RedirectStandardError (Join-Path $logDir 'shisa-server.err.log') `
  -WindowStyle Hidden

Start-Process -FilePath 'node' `
  -ArgumentList (Join-Path $root 'node_modules/vite/bin/vite.js') `
  -WorkingDirectory (Join-Path $root 'client') `
  -RedirectStandardOutput (Join-Path $logDir 'shisa-client.log') `
  -RedirectStandardError (Join-Path $logDir 'shisa-client.err.log') `
  -WindowStyle Hidden

Write-Output "Started. Logs in $logDir"

