param(
  [Parameter(Mandatory = $true)][string]$In,
  [Parameter(Mandatory = $true)][string]$Out,
  [int]$Size = 900
)

# Уменьшение фотографии и сохранение в JPEG.
# Используется скриптом scripts/fetch-portfolio-gallery.mjs:
# оригиналы с сайта весят по 2-3 МБ, после ресайза - около 100 КБ.

Add-Type -AssemblyName System.Drawing

$img = [System.Drawing.Image]::FromFile($In)
try {
  $ratio = $Size / [Math]::Max($img.Width, $img.Height)
  if ($ratio -gt 1) { $ratio = 1 }
  $w = [int]($img.Width * $ratio)
  $h = [int]($img.Height * $ratio)

  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::White)
  $g.InterpolationMode = 'HighQualityBicubic'
  $g.DrawImage($img, 0, 0, $w, $h)

  $enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
    Where-Object { $_.MimeType -eq 'image/jpeg' }
  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
    [System.Drawing.Imaging.Encoder]::Quality, 82)

  $bmp.Save($Out, $enc, $ep)
  $g.Dispose()
  $bmp.Dispose()
}
finally {
  $img.Dispose()
}
