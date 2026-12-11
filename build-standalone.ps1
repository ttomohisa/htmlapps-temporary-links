[CmdletBinding()]
param([switch]$Check)
$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest
$root = $PSScriptRoot
$config = Get-Content -LiteralPath (Join-Path $root 'app.config.json') -Raw -Encoding UTF8 | ConvertFrom-Json
if ($config.version -cnotmatch '^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$') { throw 'Expected a stable version in app.config.json.' }
if ($config.build.output -cne 'temporary-links.html' -or !$config.build.blockRuntimeNetwork -or
    !$config.build.selfExtract.enabled -or $config.build.selfExtract.output -cne 'dist/index.self-extract.html') {
  throw 'Expected the Temporary Links distribution paths and offline policy in app.config.json.'
}

$utf8 = New-Object System.Text.UTF8Encoding($false)
$svg = [IO.File]::ReadAllText((Join-Path $root 'assets/favicon.svg'), $utf8).Trim()
$html = [IO.File]::ReadAllText((Join-Path $root 'src/index.template.html'), $utf8)
$values = @{
  '__APP_VERSION__' = $config.version
  '__HEADER_SVG__' = $svg
  '__FAVICON_URI__' = 'data:image/svg+xml,' + [Uri]::EscapeDataString($svg)
}
foreach ($token in $values.Keys) {
  if (!$html.Contains($token)) { throw "Missing template placeholder: $token" }
  $html = $html.Replace($token, $values[$token])
}
$dist = Join-Path $root 'dist'
[void][IO.Directory]::CreateDirectory($dist)
$readable = Join-Path $dist 'index.html'
[IO.File]::WriteAllText($readable, $html, $utf8)
$download = Join-Path $root $config.build.output
if ($Check) {
  if (!(Test-Path -LiteralPath $download) -or
      [Convert]::ToBase64String([IO.File]::ReadAllBytes($download)) -cne [Convert]::ToBase64String($utf8.GetBytes($html))) {
    throw 'temporary-links.html is stale. Run build-standalone.ps1 and commit the generated HTML.'
  }
} else {
  Copy-Item -LiteralPath $readable -Destination $download
}
& (Join-Path $root 'scripts/build-self-extract.ps1') -InputPath $readable -OutputPath (Join-Path $root $config.build.selfExtract.output) -AppName $config.name -AppNameJa $config.nameJa
