Set-Location "d:\AI Projects\Spectra"
$ErrorActionPreference = 'Stop'
$base = 'http://localhost:5005/api'
$results = New-Object System.Collections.Generic.List[object]

function Add-Result {
  param(
    [string]$Name,
    [bool]$Passed,
    [int]$Status,
    [string]$Code,
    [string]$Message
  )

  $results.Add([pscustomobject]@{
    check = $Name
    passed = $Passed
    status = $Status
    code = $Code
    message = $Message
  })
}

function Get-ErrorEnvelope {
  param([System.Exception]$Exception)

  $response = $Exception.Response
  if ($null -eq $response) {
    return [pscustomobject]@{ status = 0; code = 'no_response'; message = $Exception.Message }
  }

  $status = [int]$response.StatusCode
  $reader = New-Object System.IO.StreamReader($response.GetResponseStream())
  $raw = $reader.ReadToEnd()
  $reader.Dispose()

  try {
    $obj = $raw | ConvertFrom-Json
    return [pscustomobject]@{
      status = $status
      code = $obj.error.code
      message = $obj.error.message
    }
  }
  catch {
    return [pscustomobject]@{ status = $status; code = 'unparsed'; message = $raw }
  }
}

try {
  $authBody = @{ username = 'admin'; password = 'Admin@123' } | ConvertTo-Json
  $authResp = Invoke-RestMethod -Uri "$base/auth/token" -Method Post -ContentType 'application/json' -Body $authBody
  $token = $authResp.data.accessToken
  if ([string]::IsNullOrWhiteSpace($token)) {
    throw 'Token missing in auth response'
  }
  Add-Result -Name 'auth_token_issue' -Passed $true -Status 200 -Code '' -Message 'Token issued'
}
catch {
  Add-Result -Name 'auth_token_issue' -Passed $false -Status 500 -Code 'auth_failed' -Message $_.Exception.Message
  throw
}

$headers = @{ Authorization = "Bearer $token" }

$tmpFile = Join-Path $env:TEMP 'spectra-p5-upload.txt'
'P5 upload smoke file' | Set-Content -Path $tmpFile -Encoding UTF8

try {
  $uploadResp = Invoke-RestMethod -Uri "$base/media/upload" -Method Post -Headers $headers -Form @{ file = Get-Item $tmpFile; productId = 'prod-001'; mediaType = 'document' }
  $isOk = ($uploadResp.data.id -like 'med-*')
  Add-Result -Name 'media_upload_success' -Passed $isOk -Status 201 -Code '' -Message ("Created media id: " + $uploadResp.data.id)
}
catch {
  $envelope = Get-ErrorEnvelope -Exception $_.Exception
  Add-Result -Name 'media_upload_success' -Passed $false -Status $envelope.status -Code $envelope.code -Message $envelope.message
}

try {
  $body = @{ name = 'Duplicate Slug'; slug = 'ai-governance'; description = 'dup'; order = 99 } | ConvertTo-Json
  $null = Invoke-RestMethod -Uri "$base/categories" -Method Post -Headers $headers -ContentType 'application/json' -Body $body
  Add-Result -Name 'guardrail_duplicate_category_slug' -Passed $false -Status 200 -Code 'expected_failure_missing' -Message 'Request unexpectedly succeeded'
}
catch {
  $envelope = Get-ErrorEnvelope -Exception $_.Exception
  $passed = ($envelope.status -eq 400) -and ($envelope.code -eq 'guardrail_failed')
  Add-Result -Name 'guardrail_duplicate_category_slug' -Passed $passed -Status $envelope.status -Code $envelope.code -Message $envelope.message
}

try {
  $body = @{ name = 'Bad Product'; slug = ('bad-prod-' + [guid]::NewGuid().ToString('N').Substring(0,6)); categoryId = 'cat-missing'; description = 'd'; problem = 'p'; solution = 's'; differentiation = 'x'; status = 'draft'; order = 10 } | ConvertTo-Json
  $null = Invoke-RestMethod -Uri "$base/products" -Method Post -Headers $headers -ContentType 'application/json' -Body $body
  Add-Result -Name 'guardrail_missing_category_reference' -Passed $false -Status 200 -Code 'expected_failure_missing' -Message 'Request unexpectedly succeeded'
}
catch {
  $envelope = Get-ErrorEnvelope -Exception $_.Exception
  $passed = ($envelope.status -eq 400) -and ($envelope.code -eq 'guardrail_failed')
  Add-Result -Name 'guardrail_missing_category_reference' -Passed $passed -Status $envelope.status -Code $envelope.code -Message $envelope.message
}

try {
  $body = @{ name = 'Published Direct'; slug = ('pub-direct-' + [guid]::NewGuid().ToString('N').Substring(0,6)); categoryId = 'cat-governance'; description = 'd'; problem = 'p'; solution = 's'; differentiation = 'x'; status = 'published'; order = 11 } | ConvertTo-Json
  $null = Invoke-RestMethod -Uri "$base/products" -Method Post -Headers $headers -ContentType 'application/json' -Body $body
  Add-Result -Name 'guardrail_publish_requires_existing_content' -Passed $false -Status 200 -Code 'expected_failure_missing' -Message 'Request unexpectedly succeeded'
}
catch {
  $envelope = Get-ErrorEnvelope -Exception $_.Exception
  $passed = ($envelope.status -eq 400) -and ($envelope.code -eq 'guardrail_failed')
  Add-Result -Name 'guardrail_publish_requires_existing_content' -Passed $passed -Status $envelope.status -Code $envelope.code -Message $envelope.message
}

try {
  $null = Invoke-RestMethod -Uri "$base/categories/cat-governance" -Method Delete -Headers $headers
  Add-Result -Name 'guardrail_delete_category_with_products' -Passed $false -Status 200 -Code 'expected_failure_missing' -Message 'Request unexpectedly succeeded'
}
catch {
  $envelope = Get-ErrorEnvelope -Exception $_.Exception
  $passed = ($envelope.status -eq 400) -and ($envelope.code -eq 'guardrail_failed')
  Add-Result -Name 'guardrail_delete_category_with_products' -Passed $passed -Status $envelope.status -Code $envelope.code -Message $envelope.message
}

$report = [pscustomobject]@{
  generatedAt = (Get-Date).ToString('o')
  phase = 'P5-P6'
  checks = @($results)
  summary = [pscustomobject]@{
    total = $results.Count
    passed = (@($results | Where-Object { $_.passed }).Count)
    failed = (@($results | Where-Object { -not $_.passed }).Count)
  }
}

$report | ConvertTo-Json -Depth 8 | Set-Content -Path 'docs/p5-p6-checklist.json' -Encoding UTF8
$report.summary | ConvertTo-Json -Compress
