# Starts the whole website on this computer: database, Laravel and the storefront.
# Right-click > Run with PowerShell, or run .\start-local.ps1
$root = $PSScriptRoot

function Test-Port($port) {
    [bool](Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
}

if (-not (Test-Port 3307)) {
    $mysqld = Join-Path $env:ProgramFiles 'MySQL\MySQL Server 8.4\bin\mysqld.exe'
    Start-Process $mysqld -ArgumentList "--defaults-file=`"$root\.local\my.ini`"" -WindowStyle Minimized
    for ($i = 0; $i -lt 30 -and -not (Test-Port 3307); $i++) { Start-Sleep -Seconds 1 }
}

if (-not (Test-Port 8000)) {
    # opcache makes every page of the admin panel open several times faster.
    $php = '-d zend_extension=opcache -d opcache.enable_cli=1 -d opcache.revalidate_freq=0 -d opcache.memory_consumption=256 -d opcache.max_accelerated_files=30000 -d max_execution_time=120'
    Start-Process php -ArgumentList "$php -S localhost:8000 -t backend/public deploy/dev-server.php" -WorkingDirectory $root -WindowStyle Minimized
}

if (-not (Test-Port 3000)) {
    Start-Process cmd -ArgumentList '/c', 'npm run dev' -WorkingDirectory "$root\frontend" -WindowStyle Minimized
    for ($i = 0; $i -lt 30 -and -not (Test-Port 3000); $i++) { Start-Sleep -Seconds 1 }
}

Write-Host 'Website: http://localhost:3000'
Write-Host 'Admin:   http://localhost:8000/admin   (login in .local\admin-login.txt)'
Start-Process 'http://localhost:3000'
