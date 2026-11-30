param(
    [string]$JarPath = 'medisure-ai.jar',
    [switch]$UseMySql,
    [string]$DatabaseUser = 'root'
)

$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (-not (Test-Path -LiteralPath $JarPath)) {
    $JarPath = 'backend/target/mediscan-chat-2.1.0.jar'
}
if (-not (Test-Path -LiteralPath $JarPath)) {
    throw "Built JAR not found. Run Maven first: mvn -f backend/pom.xml package"
}

if ($UseMySql) {
    $dbSecret = Read-Host 'MySQL password' -AsSecureString
    $env:MEDISCAN_DB_URL = 'jdbc:mysql://localhost:3306/mediscan'
    $env:MEDISCAN_DB_DRIVER = 'com.mysql.cj.jdbc.Driver'
    $env:MEDISCAN_DB_USER = $DatabaseUser
    $env:MEDISCAN_DB_PASSWORD = [System.Net.NetworkCredential]::new('', $dbSecret).Password
} else {
    New-Item -ItemType Directory -Force 'data' | Out-Null
    Remove-Item Env:MEDISCAN_DB_URL, Env:MEDISCAN_DB_DRIVER, Env:MEDISCAN_DB_USER, Env:MEDISCAN_DB_PASSWORD -ErrorAction SilentlyContinue
}

$apiSecret = Read-Host 'OpenAI API key (press Enter to start without AI replies)' -AsSecureString
$apiKey = [System.Net.NetworkCredential]::new('', $apiSecret).Password
if ($apiKey) { $env:OPENAI_API_KEY = $apiKey }
else { Remove-Item Env:OPENAI_API_KEY -ErrorAction SilentlyContinue }

try {
    & 'C:\Program Files\Java\jdk-21\bin\java.exe' -jar $JarPath
} finally {
    Remove-Item Env:MEDISCAN_DB_PASSWORD, Env:OPENAI_API_KEY -ErrorAction SilentlyContinue
}
