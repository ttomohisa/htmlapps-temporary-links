# Stage public paths separately from local build reports and release archives.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$site = Join-Path $root 'dist/site'
if (Test-Path -LiteralPath $site) { Remove-Item -LiteralPath $site -Recurse -Force }
[void][IO.Directory]::CreateDirectory($site)
foreach ($file in @('index.html', '.nojekyll', 'app.config.json', 'LICENSE', 'README.md', 'README.ja.md', 'CHANGELOG.md', 'APP_SPEC.md', 'CONTRIBUTING.md', 'SECURITY.md', 'THIRD_PARTY_NOTICES.md', 'VERIFY_OFFLINE.md')) {
  Copy-Item -LiteralPath (Join-Path $root $file) -Destination $site
}
Copy-Item -LiteralPath (Join-Path $root 'dist/index.html') -Destination (Join-Path $site 'temporary-links.html')
Copy-Item -LiteralPath (Join-Path $root 'dist/index.self-extract.html') -Destination $site
Copy-Item -LiteralPath (Join-Path $root 'assets') -Destination $site -Recurse
Copy-Item -LiteralPath (Join-Path $root 'schemas') -Destination $site -Recurse
Copy-Item -LiteralPath (Join-Path $root 'docs') -Destination $site -Recurse
