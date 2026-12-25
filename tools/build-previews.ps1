$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$folder = Join-Path $root 'previews'
$source = Join-Path $folder 'source'
$images = @{}
foreach ($name in @('desktop','ai','fullscreen','video')) {
    $images[$name] = [System.Drawing.Image]::FromFile((Join-Path $source "$name.png"))
}
function Get-RoundPath([System.Drawing.RectangleF]$r, [float]$radius) {
    $p = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $d = $radius * 2
    $p.AddArc($r.X,$r.Y,$d,$d,180,90)
    $p.AddArc($r.Right-$d,$r.Y,$d,$d,270,90)
    $p.AddArc($r.Right-$d,$r.Bottom-$d,$d,$d,0,90)
    $p.AddArc($r.X,$r.Bottom-$d,$d,$d,90,90)
    $p.CloseFigure()
    return $p
}
function Draw-Text($g, [string]$text, [float]$size, [bool]$bold, [string]$color, [System.Drawing.RectangleF]$box) {
    $style = if ($bold) { [System.Drawing.FontStyle]::Bold } else { [System.Drawing.FontStyle]::Regular }
    $font = [System.Drawing.Font]::new('Segoe UI', $size, $style, [System.Drawing.GraphicsUnit]::Pixel)
    $brush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($color))
    try { $g.DrawString($text, $font, $brush, $box) } finally { $font.Dispose(); $brush.Dispose() }
}
function Draw-Fit($g, $image, [System.Drawing.RectangleF]$crop, [System.Drawing.RectangleF]$box, [float]$maxScale = 10) {
    $scale = [Math]::Min($maxScale, [Math]::Min($box.Width/$crop.Width, $box.Height/$crop.Height))
    $w = $crop.Width*$scale; $h = $crop.Height*$scale
    $rect = [System.Drawing.RectangleF]::new($box.X+($box.Width-$w)/2,$box.Y+($box.Height-$h)/2,$w,$h)
    $path = Get-RoundPath $rect 14
    $state = $g.Save()
    try {
        $g.SetClip($path)
        $g.DrawImage($image, $rect, $crop, [System.Drawing.GraphicsUnit]::Pixel)
    } finally { $g.Restore($state) }
    $pen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(100,110,140,180), 2)
    try { $g.DrawPath($pen, $path) } finally { $pen.Dispose(); $path.Dispose() }
}
function New-Canvas([string]$number, [string]$title, [string]$subtitle) {
    $bitmap = [System.Drawing.Bitmap]::new(1600,900)
    $g = [System.Drawing.Graphics]::FromImage($bitmap)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $bg = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
        [System.Drawing.Rectangle]::new(0,0,1600,900),
        [System.Drawing.Color]::FromArgb(17,32,49), [System.Drawing.Color]::FromArgb(24,18,39), 25)
    $g.FillRectangle($bg,0,0,1600,900); $bg.Dispose()
    $line = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(65,118,184))
    $g.FillRectangle($line,52,40,5,111); $line.Dispose()
    Draw-Text $g "LIQUIDGLASS   /   PREVIEW $number" 18 $true '#91BFFF' ([System.Drawing.RectangleF]::new(75,34,1200,29))
    Draw-Text $g $title 54 $true '#F5F7FF' ([System.Drawing.RectangleF]::new(72,62,1450,72))
    Draw-Text $g $subtitle 23 $false '#AAB8CF' ([System.Drawing.RectangleF]::new(76,132,1420,38))
    return @($bitmap,$g)
}
function Save-Canvas($canvas, [string]$name) {
    $canvas[1].Dispose()
    try { $canvas[0].Save((Join-Path $folder "$name.png"), [System.Drawing.Imaging.ImageFormat]::Png) }
    finally { $canvas[0].Dispose() }
}
function Rect([float]$x,[float]$y,[float]$w,[float]$h) {
    return [System.Drawing.RectangleF]::new($x,$y,$w,$h)
}
$items = @(
    @{id='01'; title='LiquidGlass Desktop'; sub='The complete Spotify desktop look'; image='desktop'; crop=(Rect 0 0 1593 889); layout='full'},
    @{id='02'; title='Now Playing'; sub='A clean view of the current track'; image='desktop'; crop=(Rect 1170 55 418 735); layout='detail'},
    @{id='03'; title='Glass Playback Bar'; sub='Controls and progress in the LiquidGlass player'; image='desktop'; crop=(Rect 0 790 1593 99); layout='bar'},
    @{id='04'; title='Fullscreen Clean Lyrics'; sub='Cover art, playback controls and synchronized lyrics'; image='fullscreen'; crop=(Rect 0 0 1919 1078); layout='full'},
    @{id='05'; title='Lyric Glow'; sub='A smooth white highlight follows the lyrics'; image='fullscreen'; crop=(Rect 915 210 995 770); layout='detail'},
    @{id='06'; title='Fullscreen Cover View'; sub='Large artwork and playback controls'; image='fullscreen'; crop=(Rect 160 105 640 880); layout='detail'},
    @{id='07'; title='Video Lyrics'; sub='Clean subtitles over supported fullscreen videos'; image='video'; crop=(Rect 0 0 1919 1079); layout='full'},
    @{id='08'; title='AI Assistant'; sub='Ask questions or find songs from Spotify'; image='ai'; crop=(Rect 0 0 375 512); layout='detail'},
    @{id='09'; title='AI Controls'; sub='Switch between questions and song search'; image='ai'; crop=(Rect 0 0 375 512); layout='controls'}
)
try {
    foreach ($item in $items) {
        $canvas = New-Canvas $item.id $item.title $item.sub
        $g = $canvas[1]
        if ($item.layout -eq 'full') {
            Draw-Fit $g $images[$item.image] $item.crop (Rect 70 180 1460 680)
        } elseif ($item.layout -eq 'detail') {
            Draw-Text $g 'LIQUIDGLASS' 20 $true '#91BFFF' (Rect 90 340 560 38)
            Draw-Text $g $item.sub 38 $true '#F5F7FF' (Rect 86 390 535 250)
            Draw-Fit $g $images[$item.image] $item.crop (Rect 655 185 860 665) 1.3
        } elseif ($item.layout -eq 'bar') {
            Draw-Text $g 'Playback controls' 36 $true '#F5F7FF' (Rect 90 320 900 60)
            Draw-Fit $g $images[$item.image] $item.crop (Rect 65 395 1470 160)
        } else {
            Draw-Text $g 'Modes and settings' 34 $true '#F5F7FF' (Rect 110 275 660 52)
            Draw-Fit $g $images.ai (Rect 0 0 375 65) (Rect 110 350 660 130) 1.7
            Draw-Text $g 'Message input' 34 $true '#F5F7FF' (Rect 840 275 660 52)
            Draw-Fit $g $images.ai (Rect 0 448 375 64) (Rect 840 350 660 130) 1.7
        }
        Save-Canvas $canvas ("preview-" + $item.id)
    }
} finally {
    foreach ($image in $images.Values) { $image.Dispose() }
}
