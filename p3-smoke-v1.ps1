$ErrorActionPreference = 'Stop'
$base = 'http://localhost:5005/api'
$results = New-Object System.Collections.Generic.List[object]

function UnwrapData($response) {
  if ($null -ne $response.data) { return $response.data }
  throw "Empty data envelope"
}

function Add-Result {
  param([string]$Entity,[string]$Create,[string]$Read,[string]$Update,[string]$Delete,[string]$Notes)
  $overall = 'PASS'
  if ($Create -eq 'FAIL' -or $Read -eq 'FAIL' -or $Update -eq 'FAIL' -or $Delete -eq 'FAIL') { $overall = 'FAIL' }
  $results.Add([PSCustomObject]@{ Entity=$Entity; Create=$Create; Read=$Read; Update=$Update; Delete=$Delete; Overall=$overall; Notes=$Notes })
}

$depProductId = $null

try {
  $created = UnwrapData (Invoke-RestMethod -Method Post -Uri "$base/categories" -ContentType 'application/json' -Body (@{ id=''; name='P3 Cat'; slug='p3-cat'; description='p3'; order=900 } | ConvertTo-Json))
  $id = $created.id
  $list = UnwrapData (Invoke-RestMethod -Method Get -Uri "$base/categories")
  $updated = UnwrapData (Invoke-RestMethod -Method Put -Uri "$base/categories/$id" -ContentType 'application/json' -Body (@{ id=$id; name='P3 Cat U'; slug='p3-cat-u'; description='p3u'; order=901 } | ConvertTo-Json))
  UnwrapData (Invoke-RestMethod -Method Delete -Uri "$base/categories/$id") | Out-Null
  $after = UnwrapData (Invoke-RestMethod -Method Get -Uri "$base/categories")
  Add-Result 'Category' ($(if($id){'PASS'}else{'FAIL'})) ($(if($list|Where-Object{$_.id -eq $id}){'PASS'}else{'FAIL'})) ($(if($updated.name -eq 'P3 Cat U'){'PASS'}else{'FAIL'})) ($(if(-not ($after|Where-Object{$_.id -eq $id})){'PASS'}else{'FAIL'})) "id=$id"
} catch { Add-Result 'Category' 'FAIL' 'FAIL' 'FAIL' 'FAIL' $_.Exception.Message }

try {
  $created = UnwrapData (Invoke-RestMethod -Method Post -Uri "$base/products" -ContentType 'application/json' -Body (@{ id=''; name='P3 Product'; slug='p3-product'; categoryId='cat-governance'; description='d'; problem='p'; solution='s'; differentiation='x'; status='draft'; order=900 } | ConvertTo-Json))
  $id = $created.id
  $list = UnwrapData (Invoke-RestMethod -Method Get -Uri "$base/products")
  $updated = UnwrapData (Invoke-RestMethod -Method Put -Uri "$base/products/$id" -ContentType 'application/json' -Body (@{ id=$id; name='P3 Product U'; slug='p3-product-u'; categoryId='cat-governance'; description='d2'; problem='p2'; solution='s2'; differentiation='x2'; status='published'; order=901 } | ConvertTo-Json))
  UnwrapData (Invoke-RestMethod -Method Delete -Uri "$base/products/$id") | Out-Null
  $after = UnwrapData (Invoke-RestMethod -Method Get -Uri "$base/products")
  Add-Result 'Product' ($(if($id){'PASS'}else{'FAIL'})) ($(if($list|Where-Object{$_.id -eq $id}){'PASS'}else{'FAIL'})) ($(if($updated.status -eq 'published'){'PASS'}else{'FAIL'})) ($(if(-not ($after|Where-Object{$_.id -eq $id})){'PASS'}else{'FAIL'})) "id=$id"
} catch { Add-Result 'Product' 'FAIL' 'FAIL' 'FAIL' 'FAIL' $_.Exception.Message }

try {
  $dep = UnwrapData (Invoke-RestMethod -Method Post -Uri "$base/products" -ContentType 'application/json' -Body (@{ id=''; name='P3 Dep'; slug='p3-dep'; categoryId='cat-governance'; description='d'; problem='p'; solution='s'; differentiation='x'; status='draft'; order=902 } | ConvertTo-Json))
  $depProductId = $dep.id
} catch {}

try {
  $created = UnwrapData (Invoke-RestMethod -Method Post -Uri "$base/sections" -ContentType 'application/json' -Body (@{ id=''; productId=$depProductId; sectionType='hero'; title='t'; content='c'; configJson='{}'; order=1; enabled=$true } | ConvertTo-Json))
  $id = $created.id
  $list = UnwrapData (Invoke-RestMethod -Method Get -Uri "$base/sections")
  $updated = UnwrapData (Invoke-RestMethod -Method Put -Uri "$base/sections/$id" -ContentType 'application/json' -Body (@{ id=$id; productId=$depProductId; sectionType='solution'; title='tu'; content='cu'; configJson='{}'; order=2; enabled=$false } | ConvertTo-Json))
  UnwrapData (Invoke-RestMethod -Method Delete -Uri "$base/sections/$id") | Out-Null
  $after = UnwrapData (Invoke-RestMethod -Method Get -Uri "$base/sections")
  Add-Result 'ProductSection' ($(if($id){'PASS'}else{'FAIL'})) ($(if($list|Where-Object{$_.id -eq $id}){'PASS'}else{'FAIL'})) ($(if($updated.sectionType -eq 'solution'){'PASS'}else{'FAIL'})) ($(if(-not ($after|Where-Object{$_.id -eq $id})){'PASS'}else{'FAIL'})) "id=$id"
} catch { Add-Result 'ProductSection' 'FAIL' 'FAIL' 'FAIL' 'FAIL' $_.Exception.Message }

try {
  $created = UnwrapData (Invoke-RestMethod -Method Post -Uri "$base/media" -ContentType 'application/json' -Body (@{ id=''; type='image'; url='https://example.com/a.png'; thumbnail='https://example.com/t.png'; productId=$depProductId; metadataJson='{}' } | ConvertTo-Json))
  $id = $created.id
  $list = UnwrapData (Invoke-RestMethod -Method Get -Uri "$base/media")
  $updated = UnwrapData (Invoke-RestMethod -Method Put -Uri "$base/media/$id" -ContentType 'application/json' -Body (@{ id=$id; type='video'; url='https://example.com/b.mp4'; thumbnail='https://example.com/t2.png'; productId=$depProductId; metadataJson='{}' } | ConvertTo-Json))
  UnwrapData (Invoke-RestMethod -Method Delete -Uri "$base/media/$id") | Out-Null
  $after = UnwrapData (Invoke-RestMethod -Method Get -Uri "$base/media")
  Add-Result 'MediaAsset' ($(if($id){'PASS'}else{'FAIL'})) ($(if($list|Where-Object{$_.id -eq $id}){'PASS'}else{'FAIL'})) ($(if($updated.type -eq 'video'){'PASS'}else{'FAIL'})) ($(if(-not ($after|Where-Object{$_.id -eq $id})){'PASS'}else{'FAIL'})) "id=$id"
} catch { Add-Result 'MediaAsset' 'FAIL' 'FAIL' 'FAIL' 'FAIL' $_.Exception.Message }

try {
  $created = UnwrapData (Invoke-RestMethod -Method Post -Uri "$base/demos" -ContentType 'application/json' -Body (@{ id=''; productId=$depProductId; demoType='embedded'; embedUrl='https://example.com'; configJson='{}' } | ConvertTo-Json))
  $id = $created.id
  $list = UnwrapData (Invoke-RestMethod -Method Get -Uri "$base/demos")
  $updated = UnwrapData (Invoke-RestMethod -Method Put -Uri "$base/demos/$id" -ContentType 'application/json' -Body (@{ id=$id; productId=$depProductId; demoType='guided'; embedUrl='https://example.com/2'; configJson='{}' } | ConvertTo-Json))
  UnwrapData (Invoke-RestMethod -Method Delete -Uri "$base/demos/$id") | Out-Null
  $after = UnwrapData (Invoke-RestMethod -Method Get -Uri "$base/demos")
  Add-Result 'Demo' ($(if($id){'PASS'}else{'FAIL'})) ($(if($list|Where-Object{$_.id -eq $id}){'PASS'}else{'FAIL'})) ($(if($updated.demoType -eq 'guided'){'PASS'}else{'FAIL'})) ($(if(-not ($after|Where-Object{$_.id -eq $id})){'PASS'}else{'FAIL'})) "id=$id"
} catch { Add-Result 'Demo' 'FAIL' 'FAIL' 'FAIL' 'FAIL' $_.Exception.Message }

try {
  $created = UnwrapData (Invoke-RestMethod -Method Post -Uri "$base/translations" -ContentType 'application/json' -Body (@{ id=''; entityType='product'; entityId=$depProductId; language='en'; field='name'; translatedValue='x' } | ConvertTo-Json))
  $id = $created.id
  $list = UnwrapData (Invoke-RestMethod -Method Get -Uri "$base/translations")
  $updated = UnwrapData (Invoke-RestMethod -Method Put -Uri "$base/translations/$id" -ContentType 'application/json' -Body (@{ id=$id; entityType='product'; entityId=$depProductId; language='en'; field='name'; translatedValue='y' } | ConvertTo-Json))
  UnwrapData (Invoke-RestMethod -Method Delete -Uri "$base/translations/$id") | Out-Null
  $after = UnwrapData (Invoke-RestMethod -Method Get -Uri "$base/translations")
  Add-Result 'Translation' ($(if($id){'PASS'}else{'FAIL'})) ($(if($list|Where-Object{$_.id -eq $id}){'PASS'}else{'FAIL'})) ($(if($updated.translatedValue -eq 'y'){'PASS'}else{'FAIL'})) ($(if(-not ($after|Where-Object{$_.id -eq $id})){'PASS'}else{'FAIL'})) "id=$id"
} catch { Add-Result 'Translation' 'FAIL' 'FAIL' 'FAIL' 'FAIL' $_.Exception.Message }

if ($depProductId) { try { UnwrapData (Invoke-RestMethod -Method Delete -Uri "$base/products/$depProductId") | Out-Null } catch {} }

$reportPath = 'D:\AI Projects\Spectra\docs\p3-crud-checklist.json'
$results | ConvertTo-Json -Depth 5 | Set-Content -Path $reportPath -Encoding UTF8
$results | Format-Table -AutoSize
Write-Output "Saved JSON report to $reportPath"
