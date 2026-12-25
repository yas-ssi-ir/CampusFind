# Charger dans le terminal qui executera Maven. Aucun secret sur disque.
param(
    [ValidateSet('demo','dev','test')][string]$Profil='demo',
    [ValidateRange(1,65535)][int]$Port=3306,
    [string]$Utilisateur='campusfind'
)
$env:SPRING_PROFILES_ACTIVE = $Profil
$env:CF_DB_PORT = "$Port"
$env:CF_DB_USER = $Utilisateur
if (-not $env:CF_DB_PASSWORD) {
    $mot = Read-Host "Mot de passe MySQL du compte $Utilisateur" -AsSecureString
    $env:CF_DB_PASSWORD = [System.Net.NetworkCredential]::new('', $mot).Password
    $mot.Dispose()
}
if ($Profil -ne 'test' -and -not $env:CF_DEMO_PASSWORD) {
    $mot = Read-Host "Mot de passe local de A, B et C (12 caracteres minimum, 72 octets maximum)" -AsSecureString
    $env:CF_DEMO_PASSWORD = [System.Net.NetworkCredential]::new('', $mot).Password
    $mot.Dispose()
}
Write-Host "Profil $Profil | MySQL 127.0.0.1 port $Port | base campusfind_$Profil"
