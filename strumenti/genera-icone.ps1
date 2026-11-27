# Genera le icone dell'app (icons/*.png). Uso:  powershell -File strumenti\genera-icone.ps1
# Serve solo se vuoi cambiare il disegno dell'icona.
Add-Type -AssemblyName System.Drawing

$radice = Split-Path -Parent $PSScriptRoot
$cartella = Join-Path $radice 'icons'
New-Item -ItemType Directory -Force $cartella | Out-Null

function Nuova-Icona([int]$px, [string]$file) {
  $bmp = New-Object System.Drawing.Bitmap $px, $px
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'

  # sfondo a quadrato pieno (iOS arrotonda da solo gli angoli)
  $rett = New-Object System.Drawing.Rectangle 0, 0, $px, $px
  $sfondo = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rett, ([System.Drawing.Color]::FromArgb(179, 32, 42)), ([System.Drawing.Color]::FromArgb(100, 14, 22)), 60
  $g.FillRectangle($sfondo, $rett)

  # tutto il disegno sta nel 70% centrale (zona sicura per le icone "maskable")
  $s = $px / 512.0
  $oro = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(232, 192, 103))
  $crema = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 246, 224))

  # stella a 5 punte
  $cx = 256 * $s; $cy = 165 * $s; $raggioEst = 80 * $s; $raggioInt = 33 * $s
  $punti = New-Object 'System.Drawing.PointF[]' 10
  for ($i = 0; $i -lt 10; $i++) {
    $ang = [Math]::PI / 5 * $i - [Math]::PI / 2
    $rag = if ($i % 2 -eq 0) { $raggioEst } else { $raggioInt }
    $punti[$i] = New-Object System.Drawing.PointF ([float]($cx + $rag * [Math]::Cos($ang))), ([float]($cy + $rag * [Math]::Sin($ang)))
  }
  $g.FillPolygon($oro, $punti)

  # numero 24
  $font = New-Object System.Drawing.Font 'Georgia', ([float](150 * $s)), ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
  $fmt = New-Object System.Drawing.StringFormat
  $fmt.Alignment = 'Center'; $fmt.LineAlignment = 'Center'
  $g.DrawString('24', $font, $crema, (New-Object System.Drawing.RectangleF 0, ([float](255 * $s)), $px, ([float](170 * $s))), $fmt)

  # filo oro sotto
  $g.FillRectangle($oro, [float](150 * $s), [float](410 * $s), [float](212 * $s), [float](8 * $s))

  $g.Dispose()
  $bmp.Save((Join-Path $cartella $file), [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Host "creata icons\$file"
}

Nuova-Icona 180 'apple-touch-icon.png'
Nuova-Icona 192 'icon-192.png'
Nuova-Icona 512 'icon-512.png'
Nuova-Icona 512 'icon-maskable-512.png'
