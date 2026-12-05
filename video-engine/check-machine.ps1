# DRIPSCALLION Video Engine - local hardware check
# Read-only diagnostic. Does not install software, download models, or contact paid services.
$ErrorActionPreference = "SilentlyContinue"

Write-Host ""
Write-Host "DRIPSCALLION AI - LOCAL VIDEO ENGINE CHECK" -ForegroundColor Cyan
Write-Host "Read-only check; no downloads or changes will be made."
Write-Host ""

$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$os = Get-CimInstance Win32_OperatingSystem
$ramGB = [math]::Round(($os.TotalVisibleMemorySize * 1KB) / 1GB, 2)
$freeRamGB = [math]::Round(($os.FreePhysicalMemory * 1KB) / 1GB, 2)
$gpus = Get-CimInstance Win32_VideoController
$disks = Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3"

Write-Host "CPU: $($cpu.Name)"
Write-Host "Logical processors: $($cpu.NumberOfLogicalProcessors)"
Write-Host "System RAM: $ramGB GB (currently free: $freeRamGB GB)"
Write-Host ""
Write-Host "Graphics adapters:"
if ($gpus) {
  $gpus | ForEach-Object {
    $vram = if ($_.AdapterRAM) { [math]::Round($_.AdapterRAM / 1GB, 2) } else { "Not reported" }
    Write-Host " - $($_.Name) | adapter memory reported: $vram GB"
  }
} else {
  Write-Host " - No graphics adapter information returned"
}
Write-Host ""
Write-Host "Disk space:"
$disks | ForEach-Object {
  Write-Host " - $($_.DeviceID) $([math]::Round($_.FreeSpace / 1GB, 1)) GB free of $([math]::Round($_.Size / 1GB, 1)) GB"
}
Write-Host ""
$python = Get-Command python -ErrorAction SilentlyContinue
$pyLauncher = Get-Command py -ErrorAction SilentlyContinue
$ffmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue
Write-Host "Python: $(if ($python) { $python.Source } elseif ($pyLauncher) { 'Python launcher found' } else { 'Not found' })"
Write-Host "FFmpeg: $(if ($ffmpeg) { $ffmpeg.Source } else { 'Not found' })"
Write-Host ""

$cpuName = [string]$cpu.Name
$isLowPower = $cpuName -match "Celeron|Pentium|Atom"
$hasNvidia = ($gpus | Where-Object { $_.Name -match "NVIDIA" }).Count -gt 0

if ($hasNvidia -and $ramGB -ge 16) {
  Write-Host "Assessment: A GPU-backed prototype may be possible; exact GPU model and dedicated VRAM still need validation." -ForegroundColor Yellow
} elseif ($isLowPower -or $ramGB -lt 16) {
  Write-Host "Assessment: This machine is suitable for app development and lightweight editing, not local photorealistic AI video diffusion." -ForegroundColor Yellow
  Write-Host "Do not download large video model weights to this machine."
} else {
  Write-Host "Assessment: More detailed GPU and model compatibility checks are needed." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Copy the full output and send it to the DRIPSCALLION project assistant."
Write-Host "No network requests were made."
