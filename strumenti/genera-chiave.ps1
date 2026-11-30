# Calcola l'"impronta" della risposta al cancello d'ingresso ("Chi sei?") da mettere in contenuti.js.
# Uso:   powershell -File strumenti\genera-chiave.ps1 -Risposta "la risposta"
# Poi copia la riga stampata dentro IMPOSTAZIONI -> accesso -> hash.
# (La risposta non viene salvata nel sito: nel codice resta solo l'impronta, ma non è una vera cassaforte.)
param([Parameter(Mandatory = $true)][string]$Risposta)

$norm = $Risposta.Normalize([Text.NormalizationForm]::FormD)
$norm = [regex]::Replace($norm, '\p{Mn}', '')
$norm = ($norm.ToLowerInvariant() -replace '[^a-z0-9]', '')
if (-not $norm) { Write-Error 'La risposta deve contenere almeno una lettera o un numero.'; exit 1 }

$sha = [System.Security.Cryptography.SHA256]::Create()
$bytes = $sha.ComputeHash([Text.Encoding]::UTF8.GetBytes('avvento:' + $norm))
$hash = ($bytes | ForEach-Object { $_.ToString('x2') }) -join ''
Write-Output "hash: `"$hash`""
