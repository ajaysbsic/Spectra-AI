$ErrorActionPreference = 'Stop'
$base = 'http://localhost:5005/api'
$results = New-Object System.Collections.Generic.List[object]

function Add-Result {
  param([string]$Entity,[string]$Create,[string]$Read,[string]$Update,[string]$Delete,[string]$Notes)
  $overall = 'PASS'
  if ($Create -eq 'FAIL' -or $Read -eq 'FAIL' -or $Update -eq 'FAIL' -or $Delete -eq 'FAIL') { $overall = 'FAIL' }
  $results.Add([PSCustomObject]@{ Entity=$Entity; Create=$Create; Read=$Read; Update=$Update; Delete=$Delete; Overall=$overall; Notes=$Notes })
}

try {
  $createBody = @{ id=''; name='P1 Test Category'; slug='p1-test-category'; description='CRUD smoke test category'; order=999 } | ConvertTo-Json
  $created = Invoke-RestMethod -Method Post -Uri "$base/categories" -ContentType 'application/json' -Body $createBody
  $id = $created.id
  $create = if ($id) { 'PASS' } else { 'FAIL' }
  $list = Invoke-RestMethod -Method Get -Uri "$base/categories"
  $read = if ($list | Where-Object { $_.id -eq $id }) { 'PASS' } else { 'FAIL' }
  $updateBody = @{ id=$id; name='P1 Test Category Updated'; slug='p1-test-category-updated'; description='updated'; order=998 } | ConvertTo-Json
  $updated = Invoke-RestMethod -Method Put -Uri "$base/categories/$id" -ContentType 'application/json' -Body $updateBody
  $update = if ($updated.name -eq 'P1 Test Category Updated') { 'PASS' } else { 'FAIL' }
  Invoke-RestMethod -Method Delete -Uri "$base/categories/$id" | Out-Null
  $after = Invoke-RestMethod -Method Get -Uri "$base/categories"
  $delete = if (-not ($after | Where-Object { $_.id -eq $id })) { 'PASS' } else { 'FAIL' }
  Add-Result -Entity 'Category' -Create $create -Read $read -Update $update -Delete $delete -Notes "id=$id"
} catch { Add-Result -Entity 'Category' -Create 'FAIL' -Read 'FAIL' -Update 'FAIL' -Delete 'FAIL' -Notes $_.Exception.Message }

$productId = $null
try {
  $createBody = @{ id=''; name='P1 Product'; slug='p1-product'; categoryId='cat-governance'; description='desc'; problem='prob'; solution='sol'; differentiation='diff'; status='draft'; order=999 } | ConvertTo-Json
  $created = Invoke-RestMethod -Method Post -Uri "$base/products" -ContentType 'application/json' -Body $createBody
  $productId = $created.id
  $create = if ($productId) { 'PASS' } else { 'FAIL' }
  $list = Invoke-RestMethod -Method Get -Uri "$base/products"
  $read = if ($list | Where-Object { $_.id -eq $productId }) { 'PASS' } else { 'FAIL' }
  $updateBody = @{ id=$productId; name='P1 Product Updated'; slug='p1-product-updated'; categoryId='cat-governance'; description='desc2'; problem='prob2'; solution='sol2'; differentiation='diff2'; status='published'; order=998 } | ConvertTo-Json
  $updated = Invoke-RestMethod -Method Put -Uri "$base/products/$productId" -ContentType 'application/json' -Body $updateBody
  $update = if ($updated.status -eq 'published') { 'PASS' } else { 'FAIL' }
  Invoke-RestMethod -Method Delete -Uri "$base/products/$productId" | Out-Null
  $after = Invoke-RestMethod -Method Get -Uri "$base/products"
  $delete = if (-not ($after | Where-Object { $_.id -eq $productId })) { 'PASS' } else { 'FAIL' }
  Add-Result -Entity 'Product' -Create $create -Read $read -Update $update -Delete $delete -Notes "id=$productId"
} catch { Add-Result -Entity 'Product' -Create 'FAIL' -Read 'FAIL' -Update 'FAIL' -Delete 'FAIL' -Notes $_.Exception.Message }

$depProductId = $null
try {
  $depBody = @{ id=''; name='P1 Dependency Product'; slug='p1-dep-product'; categoryId='cat-governance'; description='dep'; problem='dep'; solution='dep'; differentiation='dep'; status='draft'; order=997 } | ConvertTo-Json
  $depCreated = Invoke-RestMethod -Method Post -Uri "$base/products" -ContentType 'application/json' -Body $depBody
  $depProductId = $depCreated.id
} catch {}

try {
  $createBody = @{ id=''; productId=$depProductId; sectionType='hero'; title='P1 Hero'; content='hero content'; configJson='{}'; order=1; enabled=$true } | ConvertTo-Json
  $created = Invoke-RestMethod -Method Post -Uri "$base/sections" -ContentType 'application/json' -Body $createBody
  $id = $created.id
  $create = if ($id) { 'PASS' } else { 'FAIL' }
  $list = Invoke-RestMethod -Method Get -Uri "$base/sections"
  $read = if ($list | Where-Object { $_.id -eq $id }) { 'PASS' } else { 'FAIL' }
  $updateBody = @{ id=$id; productId=$depProductId; sectionType='solution'; title='Updated'; content='updated'; configJson='{"x":1}'; order=2; enabled=$false } | ConvertTo-Json
  $updated = Invoke-RestMethod -Method Put -Uri "$base/sections/$id" -ContentType 'application/json' -Body $updateBody
  $update = if ($updated.sectionType -eq 'solution') { 'PASS' } else { 'FAIL' }
  Invoke-RestMethod -Method Delete -Uri "$base/sections/$id" | Out-Null
  $after = Invoke-RestMethod -Method Get -Uri "$base/sections"
  $delete = if (-not ($after | Where-Object { $_.id -eq $id })) { 'PASS' } else { 'FAIL' }
  Add-Result -Entity 'ProductSection' -Create $create -Read $read -Update $update -Delete $delete -Notes "id=$id"
} catch { Add-Result -Entity 'ProductSection' -Create 'FAIL' -Read 'FAIL' -Update 'FAIL' -Delete 'FAIL' -Notes $_.Exception.Message }

try {
  $createBody = @{ id=''; type='image'; url='https://example.com/a.png'; thumbnail='https://example.com/t.png'; productId=$depProductId; metadataJson='{"alt":"x"}' } | ConvertTo-Json
  $created = Invoke-RestMethod -Method Post -Uri "$base/media" -ContentType 'application/json' -Body $createBody
  $id = $created.id
  $create = if ($id) { 'PASS' } else { 'FAIL' }
  $list = Invoke-RestMethod -Method Get -Uri "$base/media"
  $read = if ($list | Where-Object { $_.id -eq $id }) { 'PASS' } else { 'FAIL' }
  $updateBody = @{ id=$id; type='video'; url='https://example.com/a2.mp4'; thumbnail='https://example.com/t2.png'; productId=$depProductId; metadataJson='{"alt":"y"}' } | ConvertTo-Json
  $updated = Invoke-RestMethod -Method Put -Uri "$base/media/$id" -ContentType 'application/json' -Body $updateBody
  $update = if ($updated.type -eq 'video') { 'PASS' } else { 'FAIL' }
  Invoke-RestMethod -Method Delete -Uri "$base/media/$id" | Out-Null
  $after = Invoke-RestMethod -Method Get -Uri "$base/media"
  $delete = if (-not ($after | Where-Object { $_.id -eq $id })) { 'PASS' } else { 'FAIL' }
  Add-Result -Entity 'MediaAsset' -Create $create -Read $read -Update $update -Delete $delete -Notes "id=$id"
} catch { Add-Result -Entity 'MediaAsset' -Create 'FAIL' -Read 'FAIL' -Update 'FAIL' -Delete 'FAIL' -Notes $_.Exception.Message }

try {
  $createBody = @{ id=''; productId=$depProductId; demoType='embedded'; embedUrl='https://example.com/demo'; configJson='{}' } | ConvertTo-Json
  $created = Invoke-RestMethod -Method Post -Uri "$base/demos" -ContentType 'application/json' -Body $createBody
  $id = $created.id
  $create = if ($id) { 'PASS' } else { 'FAIL' }
  $list = Invoke-RestMethod -Method Get -Uri "$base/demos"
  $read = if ($list | Where-Object { $_.id -eq $id }) { 'PASS' } else { 'FAIL' }
  $updateBody = @{ id=$id; productId=$depProductId; demoType='guided'; embedUrl='https://example.com/demo2'; configJson='{"step":2}' } | ConvertTo-Json
  $updated = Invoke-RestMethod -Method Put -Uri "$base/demos/$id" -ContentType 'application/json' -Body $updateBody
  $update = if ($updated.demoType -eq 'guided') { 'PASS' } else { 'FAIL' }
  Invoke-RestMethod -Method Delete -Uri "$base/demos/$id" | Out-Null
  $after = Invoke-RestMethod -Method Get -Uri "$base/demos"
  $delete = if (-not ($after | Where-Object { $_.id -eq $id })) { 'PASS' } else { 'FAIL' }
  Add-Result -Entity 'Demo' -Create $create -Read $read -Update $update -Delete $delete -Notes "id=$id"
} catch { Add-Result -Entity 'Demo' -Create 'FAIL' -Read 'FAIL' -Update 'FAIL' -Delete 'FAIL' -Notes $_.Exception.Message }

try {
  $createBody = @{ id=''; entityType='product'; entityId=$depProductId; language='en'; field='name'; translatedValue='P1 Dep EN' } | ConvertTo-Json
  $created = Invoke-RestMethod -Method Post -Uri "$base/translations" -ContentType 'application/json' -Body $createBody
  $id = $created.id
  $create = if ($id) { 'PASS' } else { 'FAIL' }
  $list = Invoke-RestMethod -Method Get -Uri "$base/translations"
  $read = if ($list | Where-Object { $_.id -eq $id }) { 'PASS' } else { 'FAIL' }
  $updateBody = @{ id=$id; entityType='product'; entityId=$depProductId; language='en'; field='name'; translatedValue='P1 Dep EN Updated' } | ConvertTo-Json
  $updated = Invoke-RestMethod -Method Put -Uri "$base/translations/$id" -ContentType 'application/json' -Body $updateBody
  $update = if ($updated.translatedValue -eq 'P1 Dep EN Updated') { 'PASS' } else { 'FAIL' }
  Invoke-RestMethod -Method Delete -Uri "$base/translations/$id" | Out-Null
  $after = Invoke-RestMethod -Method Get -Uri "$base/translations"
  $delete = if (-not ($after | Where-Object { $_.id -eq $id })) { 'PASS' } else { 'FAIL' }
  Add-Result -Entity 'Translation' -Create $create -Read $read -Update $update -Delete $delete -Notes "id=$id"
} catch { Add-Result -Entity 'Translation' -Create 'FAIL' -Read 'FAIL' -Update 'FAIL' -Delete 'FAIL' -Notes $_.Exception.Message }

if ($depProductId) { try { Invoke-RestMethod -Method Delete -Uri "$base/products/$depProductId" | Out-Null } catch {} }

$reportPath = 'D:\AI Projects\Spectra\docs\p1-crud-checklist.json'
$results | ConvertTo-Json -Depth 5 | Set-Content -Path $reportPath -Encoding UTF8

$results | Format-Table -AutoSize
Write-Output "Saved JSON report to $reportPath"
