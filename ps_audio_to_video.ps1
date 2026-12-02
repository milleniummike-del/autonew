<#
.SYNOPSIS
    Replaces the audio of a video with a WAV or MP3 file using ffmpeg.
.EXAMPLE
    .\Replace-Audio.ps1 -Video clip.mp4 -Audio music.mp3
.EXAMPLE
    .\Replace-Audio.ps1 clip.mkv voice.wav -Output final.mkv -Force
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory, Position = 0)]
    [string]$Video,

    [Parameter(Mandatory, Position = 1)]
    [string]$Audio,

    # Default: <video name>_newaudio.<ext>, next to the source video
    [string]$Output,

    # End at whichever input is shorter.
    # Default: keep the video's length (pad short audio with silence, trim long audio).
    [switch]$CutToShortest,

    # Overwrite an existing output file
    [switch]$Force
)

$ErrorActionPreference = 'Stop'

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
    throw "ffmpeg was not found in PATH."
}

foreach ($file in $Video, $Audio) {
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) {
        throw "File not found: $file"
    }
}

$videoPath = (Resolve-Path -LiteralPath $Video).ProviderPath
$audioPath = (Resolve-Path -LiteralPath $Audio).ProviderPath

if ([IO.Path]::GetExtension($audioPath) -notin '.wav', '.mp3') {
    throw "Audio must be a .wav or .mp3 file."
}

if (-not $Output) {
    $name = [IO.Path]::GetFileNameWithoutExtension($videoPath) + '_newaudio' +
            [IO.Path]::GetExtension($videoPath)
    $Output = Join-Path ([IO.Path]::GetDirectoryName($videoPath)) $name
}
$outputPath = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Output)

if ($outputPath -in $videoPath, $audioPath) {
    throw "Output must be different from the input files."
}
if ((Test-Path -LiteralPath $outputPath) -and -not $Force) {
    throw "Output already exists: $outputPath (use -Force to overwrite)"
}

# WebM doesn't accept AAC, so use Opus there
$codec = if ([IO.Path]::GetExtension($outputPath) -eq '.webm') { 'libopus' } else { 'aac' }

$ffArgs = @(
    '-hide_banner'
    '-y'
    '-i', $videoPath
    '-i', $audioPath
    '-map', '0:v:0'       # video from the first input only (drops original audio)
    '-map', '1:a:0'       # audio from the second input
    '-c:v', 'copy'        # no video re-encode
    '-c:a', $codec
    '-b:a', '192k'
)
if (-not $CutToShortest) { $ffArgs += '-af', 'apad' }
$ffArgs += '-shortest', $outputPath

& ffmpeg @ffArgs

if ($LASTEXITCODE -ne 0) {
    throw "ffmpeg failed with exit code $LASTEXITCODE."
}

Write-Host "Done: $outputPath" -ForegroundColor Green