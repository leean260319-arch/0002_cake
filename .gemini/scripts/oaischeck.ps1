param (
    [string]$target
)

function Run-Check {
    param (
        [string]$command,
        [string]$file
    )
    Write-Host "Running command: $command $file"
    Invoke-Expression "$command $file"
}

if (Test-Path -PathType Container $target) {
    Get-ChildItem -Path $target -Filter *.py -Recurse | ForEach-Object {
        $file = $_.FullName
        Write-Host "--- Checking file: $file ---"
        Run-Check "python -m py_compile" $file
        Run-Check "uv run pylint" $file
        Run-Check "uv run flake8" $file
        Run-Check "uv run mypy" $file
        Write-Host "--- Finished checking file: $file ---`n"
    }
} elseif (Test-Path -PathType Leaf $target) {
    $file = $target
    Write-Host "--- Checking file: $file ---"
    Run-Check "python -m py_compile" $file
    Run-Check "uv run pylint" $file
    Run-Check "uv run flake8" $file
    Run-Check "uv run mypy" $file
    Write-Host "--- Finished checking file: $file ---`n"
} else {
    Write-Host "Target '$target' not found."
}
