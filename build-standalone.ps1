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
$appLicense = [IO.File]::ReadAllText((Join-Path $root 'LICENSE'), $utf8).TrimEnd()
$notices = [IO.File]::ReadAllText((Join-Path $root 'THIRD_PARTY_NOTICES.md'), $utf8)
$loaderLicense = [regex]::Match($notices, '(?ms)^MIT License\r?\n.*$')
if (!$loaderLicense.Success) { throw 'Missing loader license in THIRD_PARTY_NOTICES.md.' }
$values = @{
  '__APP_VERSION__' = $config.version
  '__APP_LICENSE_TEXT__' = [Net.WebUtility]::HtmlEncode($appLicense)
  '__LOADER_LICENSE_TEXT__' = [Net.WebUtility]::HtmlEncode($loaderLicense.Value.TrimEnd())
  '__REPOSITORY_URL__' = 'https://github.com/' + [Uri]::EscapeDataString($config.repository.owner) + '/' + [Uri]::EscapeDataString($config.repository.name)
  '__HEADER_SVG__' = $svg
  '__FAVICON_URI__' = 'data:image/svg+xml,' + [Uri]::EscapeDataString($svg)
}
foreach ($token in $values.Keys) {
  if (!$html.Contains($token)) { throw "Missing template placeholder: $token" }
  $html = $html.Replace($token, $values[$token])
}
# Keep the generation time of an identical checked-in HTML, including in CI.
$download = Join-Path $root $config.build.output
$builtAt = [DateTime]::UtcNow.ToString("yyyy-MM-dd HH:mm 'UTC'", [Globalization.CultureInfo]::InvariantCulture)
if (!$html.Contains('__BUILT_AT_UTC__')) { throw 'Missing build time in the template.' }
if (Test-Path -LiteralPath $download) {
  $previous = [IO.File]::ReadAllText($download, $utf8)
  $stamp = [regex]::Match($previous, '<dd id="builtAt">([0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2} UTC)</dd>')
  if ($stamp.Success -and $html.Replace('__BUILT_AT_UTC__', $stamp.Groups[1].Value) -ceq $previous) {
    $builtAt = $stamp.Groups[1].Value
  }
}
$html = $html.Replace('__BUILT_AT_UTC__', $builtAt)
$html = & (Join-Path $Root 'scripts/expand-app-info.ps1') -Template $html -Timestamp ($builtAt.Replace(' UTC','Z').Replace(' ','T'))
$dist = Join-Path $root 'dist'
[void][IO.Directory]::CreateDirectory($dist)
$readable = Join-Path $dist 'index.html'
[IO.File]::WriteAllText($readable, $html, $utf8)
if ($Check) {
  if (!(Test-Path -LiteralPath $download) -or
      [Convert]::ToBase64String([IO.File]::ReadAllBytes($download)) -cne [Convert]::ToBase64String($utf8.GetBytes($html))) {
    throw 'temporary-links.html is stale. Run build-standalone.ps1 and commit the generated HTML.'
  }
} else {
  Copy-Item -LiteralPath $readable -Destination $download
}
& (Join-Path $root 'scripts/build-self-extract.ps1') -InputPath $readable -OutputPath (Join-Path $root $config.build.selfExtract.output) -AppName $config.name -AppNameJa $config.nameJa
