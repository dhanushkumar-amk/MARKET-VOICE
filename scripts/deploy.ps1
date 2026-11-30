<#
.SYNOPSIS
  Deploys MarketVoice backend (Render) and frontend (Vercel).

.DESCRIPTION
  1. Runs syntax checks and unit tests (unless -SkipTests is set).
  2. Updates vercel.json so /api/* rewrites to your Render backend URL.
  3. Optionally triggers a Render Deploy Hook if -RenderDeployHook (or $env:RENDER_DEPLOY_HOOK) is set.
  4. Verifies Render /api/health.
  5. Deploys the static frontend (public/) to Vercel production.

.EXAMPLE
  .\scripts\deploy.ps1 -RenderUrl "https://marketvoice-api.onrender.com"

.EXAMPLE
  .\scripts\deploy.ps1 -RenderUrl "https://marketvoice-api.onrender.com" -RenderDeployHook "https://api.render.com/deploy/srv-xxx?key=yyy"
#>

[CmdletBinding()]
param(
  [string]$RenderUrl = $env:RENDER_URL,
  [string]$RenderDeployHook = $env:RENDER_DEPLOY_HOOK,
  [switch]$SkipTests,
  [switch]$SkipVercel
)

$ErrorActionPreference = "Stop"

$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
Set-Location $RepoRoot

function Write-Step([string]$Message) {
  Write-Host "`n==> $Message" -ForegroundColor Cyan
}

# 1. Pre-flight checks
if (-not $SkipTests) {
  Write-Step "Running syntax check and unit tests"
  npm run check
  if ($LASTEXITCODE -ne 0) { throw "npm run check failed" }
  npm test
  if ($LASTEXITCODE -ne 0) { throw "npm test failed" }
} else {
  Write-Step "Skipping tests (-SkipTests)"
}

# 2. Resolve and validate Render URL
$VercelConfigPath = Join-Path $RepoRoot "vercel.json"
if (-not (Test-Path $VercelConfigPath)) {
  throw "vercel.json not found at $VercelConfigPath"
}

$VercelConfig = Get-Content $VercelConfigPath -Raw | ConvertFrom-Json

if ($RenderUrl) {
  $RenderUrl = $RenderUrl.Trim().TrimEnd("/")
  if ($RenderUrl -notmatch "^https?://") {
    throw "RenderUrl must start with https:// or http:// (got: $RenderUrl)"
  }
  if ($VercelConfig.rewrites -and $VercelConfig.rewrites.Count -gt 0) {
    $VercelConfig.rewrites[0].destination = "$RenderUrl/api/:path*"
    $VercelConfig | ConvertTo-Json -Depth 10 | Set-Content $VercelConfigPath -Encoding UTF8
    Write-Step "Updated vercel.json API rewrite -> $RenderUrl/api/:path*"
  }
} else {
  $ConfiguredDest = $VercelConfig.rewrites[0].destination
  $RenderUrl = $ConfiguredDest -replace "/api/:path\*$", ""
  Write-Step "Using Render URL from vercel.json: $RenderUrl"
}

# 3. Trigger Render deploy hook if provided
if ($RenderDeployHook) {
  Write-Step "Triggering Render deploy hook"
  $HookResponse = Invoke-RestMethod -Method Post -Uri $RenderDeployHook
  Write-Host "Render deploy triggered: $($HookResponse | ConvertTo-Json -Compress)"
} else {
  Write-Host "Tip: Pass -RenderDeployHook or set `$env:RENDER_DEPLOY_HOOK to auto-trigger Render on deploy." -ForegroundColor DarkGray
}

# 4. Health check Render backend
Write-Step "Checking Render backend health ($RenderUrl/api/health)"
$MaxAttempts = 12
$Healthy = $false
for ($i = 1; $i -le $MaxAttempts; $i++) {
  try {
    $Health = Invoke-RestMethod -Method Get -Uri "$RenderUrl/api/health" -TimeoutSec 15
    if ($Health.status -eq "ok") {
      Write-Host "Backend healthy: $($Health | ConvertTo-Json -Compress)" -ForegroundColor Green
      $Healthy = $true
      break
    }
  } catch {
    Write-Host "Attempt $i/${MaxAttempts}: waiting for Render backend (cold starts can take ~50s)..." -ForegroundColor Yellow
    Start-Sleep -Seconds 5
  }
}

if (-not $Healthy) {
  Write-Warning "Render backend did not respond healthy at $RenderUrl/api/health. Make sure the Render service is deployed and running."
}

# 5. Deploy frontend to Vercel
if (-not $SkipVercel) {
  Write-Step "Deploying frontend to Vercel (production)"
  $VercelCmd = Get-Command vercel -ErrorAction SilentlyContinue
  if ($VercelCmd) {
    vercel --prod --yes
  } else {
    npx --yes vercel --prod --yes
  }
  if ($LASTEXITCODE -ne 0) { throw "Vercel deployment failed" }
  Write-Step "Deployment complete!"
} else {
  Write-Step "Skipping Vercel deployment (-SkipVercel)"
}
