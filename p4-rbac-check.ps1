$ErrorActionPreference = 'Stop'
$base='http://localhost:5005/api'

$unauthStatus=$null
try {
  Invoke-RestMethod -Method Post -Uri "$base/categories" -ContentType 'application/json' -Body (@{id='';name='NoAuth';slug='no-auth';description='x';order=1}|ConvertTo-Json) | Out-Null
} catch {
  if ($_.Exception.Response) { $unauthStatus=[int]$_.Exception.Response.StatusCode }
}

$editorAuth = Invoke-RestMethod -Method Post -Uri "$base/auth/token" -ContentType 'application/json' -Body (@{username='editor';password='Editor@123'}|ConvertTo-Json)
$editorToken = $editorAuth.data.accessToken
$editorHeaders = @{ Authorization = "Bearer $editorToken" }
$createdByEditor = Invoke-RestMethod -Method Post -Uri "$base/categories" -Headers $editorHeaders -ContentType 'application/json' -Body (@{id='';name='Editor Category';slug='editor-cat';description='x';order=77}|ConvertTo-Json)
$editorCreatedId = $createdByEditor.data.id

$editorDeleteStatus=$null
try {
  Invoke-RestMethod -Method Delete -Uri "$base/categories/$editorCreatedId" -Headers $editorHeaders | Out-Null
} catch {
  if ($_.Exception.Response) { $editorDeleteStatus=[int]$_.Exception.Response.StatusCode }
}

$adminAuth = Invoke-RestMethod -Method Post -Uri "$base/auth/token" -ContentType 'application/json' -Body (@{username='admin';password='Admin@123'}|ConvertTo-Json)
$adminToken = $adminAuth.data.accessToken
$adminHeaders = @{ Authorization = "Bearer $adminToken" }
$adminDelete = Invoke-RestMethod -Method Delete -Uri "$base/categories/$editorCreatedId" -Headers $adminHeaders

[PSCustomObject]@{
  UnauthorizedWriteStatus = $unauthStatus
  EditorCreateId = $editorCreatedId
  EditorDeleteStatus = $editorDeleteStatus
  AdminDeleteConfirmed = $adminDelete.data.deleted
} | Format-List
