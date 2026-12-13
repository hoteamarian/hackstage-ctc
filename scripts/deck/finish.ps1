# The deck's last step (docs/PREZENTARE.md, step 8), through PowerPoint itself: saves the deck with its fonts embedded
# (Instrument Sans and Geist Mono must be installed: install-fonts.ps1), exports the backup PDF and, with -Renders, one
# 1920 x 1080 PNG per slide for the visual check. Prints the fonts the deck uses and whether each one is embedded.
param(
  [string]$Deck = "docs\prezentare\NIBIRU-Fan-Pass-prejurizare.pptx",
  [string]$Renders = ""
)
$ErrorActionPreference = "Stop"
$deckPath = (Resolve-Path $Deck).Path
$dir = Split-Path $deckPath
$name = [System.IO.Path]::GetFileNameWithoutExtension($deckPath)
$saved = Join-Path $dir "$name.embedded.pptx"
$pdf = Join-Path $dir "$name.pdf"

$ppt = New-Object -ComObject PowerPoint.Application
try {
  # Open(FileName, ReadOnly, Untitled, WithWindow): read-write, titled, no window.
  $pres = $ppt.Presentations.Open($deckPath, 0, 0, 0)
  # SaveAs(FileName, ppSaveAsOpenXMLPresentation = 24, EmbedTrueTypeFonts = msoTrue)
  $pres.SaveAs($saved, 24, -1)
  # SaveCopyAs(FileName, ppSaveAsPDF = 32): the PDF, without changing the open file.
  $pres.SaveCopyAs($pdf, 32)
  foreach ($font in $pres.Fonts) { Write-Host ("font: {0} (embedded: {1})" -f $font.Name, ($font.Embedded -ne 0)) }
  if ($Renders -ne "") {
    New-Item -ItemType Directory -Force -Path $Renders | Out-Null
    $out = (Resolve-Path $Renders).Path
    Get-ChildItem -Path $out -Filter "slide-*.png" | Remove-Item -Force
    foreach ($slide in $pres.Slides) {
      $file = Join-Path $out ("slide-{0:D2}.png" -f $slide.SlideIndex)
      $slide.Export($file, "PNG", 1920, 1080)
    }
    Write-Host "renders: $out"
  }
  $pres.Close()
} finally {
  $ppt.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($ppt) | Out-Null
}
Move-Item -Force -Path $saved -Destination $deckPath
Write-Host "saved with embedded fonts: $deckPath"
Write-Host "pdf: $pdf"
