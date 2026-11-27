# Crea avvento-promemoria.ics: 24 eventi (uno al giorno, ore 8:00) con notifica nel Calendario di iPhone/Mac.
# Uso (dopo aver pubblicato il sito, per mettere il link giusto nella notifica):
#   powershell -File strumenti\genera-ics.ps1 -Url "https://TUONOME.github.io/calendario-avvento/"
param(
  [string]$Url = "",
  [int]$Anno = 2026,
  [string]$Ora = "080000",          # HHMMSS
  [string]$Titolo = "Apri la casella di oggi del calendario dell'Avvento"
)

$radice = Split-Path -Parent $PSScriptRoot
$destinazione = Join-Path $radice 'avvento-promemoria.ics'
$adesso = (Get-Date).ToUniversalTime().ToString('yyyyMMddTHHmmssZ')

$righe = New-Object System.Collections.Generic.List[string]
$righe.Add('BEGIN:VCALENDAR'); $righe.Add('VERSION:2.0'); $righe.Add('PRODID:-//Calendario Avvento//IT')
$righe.Add('CALSCALE:GREGORIAN'); $righe.Add('X-WR-CALNAME:Calendario dell''Avvento')

for ($g = 1; $g -le 24; $g++) {
  $giorno = '{0}12{1:00}' -f $Anno, $g
  $fine = ([datetime]::ParseExact($Ora, 'HHmmss', $null)).AddMinutes(10).ToString('HHmmss')
  $descr = "Casella numero $g"
  if ($Url) { $descr += "\n$Url" }
  $righe.Add('BEGIN:VEVENT')
  $righe.Add("UID:avvento-$Anno-$g@calendario-avvento")
  $righe.Add("DTSTAMP:$adesso")
  $righe.Add("DTSTART:${giorno}T$Ora")          # ora "fluttuante": le 8:00 ovunque ti trovi
  $righe.Add("DTEND:${giorno}T$fine")
  $righe.Add("SUMMARY:🎄 $g dicembre · $Titolo")
  $righe.Add("DESCRIPTION:$descr")
  if ($Url) { $righe.Add("URL:$Url") }
  $righe.Add('BEGIN:VALARM'); $righe.Add('ACTION:DISPLAY'); $righe.Add("DESCRIPTION:🎄 C'è una sorpresa per te!"); $righe.Add('TRIGGER:PT0M'); $righe.Add('END:VALARM')
  $righe.Add('END:VEVENT')
}
$righe.Add('END:VCALENDAR')

# Fine riga CRLF come richiede lo standard, UTF-8 senza BOM
[System.IO.File]::WriteAllText($destinazione, (($righe -join "`r`n") + "`r`n"), (New-Object System.Text.UTF8Encoding $false))
Write-Host "Creato $destinazione (24 eventi, ore $Ora)"
