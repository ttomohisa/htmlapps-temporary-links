$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
  & ./scripts/check-powershell-syntax.ps1
  & ./build-standalone.ps1 -Check
  node --test
  if ($LASTEXITCODE -ne 0) { throw 'Application tests failed.' }
} finally {
  Pop-Location
}
