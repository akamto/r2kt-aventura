param([string]$Out, [int]$Cols = 3, [int]$Cell = 360, [string]$List)
Add-Type -AssemblyName System.Drawing
$Files = $List.Split(';') | Where-Object { $_ }
$rows = [Math]::Ceiling($Files.Count / $Cols)
$bmp = New-Object System.Drawing.Bitmap ($Cols * $Cell), ($rows * $Cell)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.Clear([System.Drawing.Color]::FromArgb(40, 40, 48))
$font = New-Object System.Drawing.Font("Segoe UI", 11)
$brush = [System.Drawing.Brushes]::White
for ($i = 0; $i -lt $Files.Count; $i++) {
  $img = [System.Drawing.Image]::FromFile($Files[$i])
  $x = ($i % $Cols) * $Cell; $y = [Math]::Floor($i / $Cols) * $Cell
  $g.DrawImage($img, $x, $y, $Cell, $Cell)
  $g.DrawString([IO.Path]::GetFileNameWithoutExtension($Files[$i]), $font, $brush, $x + 6, $y + 4)
  $img.Dispose()
}
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
