# SERVIDOR LOCAL EN POWERSHELL PARA SANDROFINANCE
# Levanta un servidor web local y gestiona los tipos MIME correctos para evitar errores CORS

$port = 8000
$localPath = $PSScriptRoot
if (-not $localPath) { $localPath = Get-Location }

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Prefixes.Add("http://127.0.0.1:$port/")

try {
    $listener.Start()
    Write-Host "=============================================" -ForegroundColor Yellow
    Write-Host "   Servidor de SandroFinance Iniciado        " -ForegroundColor DarkYellow
    Write-Host "   Dirección: http://127.0.0.1:$port/        " -ForegroundColor Yellow
    Write-Host "=============================================" -ForegroundColor Yellow
    Write-Host "Abriendo el navegador..." -ForegroundColor Gray
    
    # Abrir el navegador con la IP loopback directa (más compatible con Opera VPN/Proxies)
    Start-Process "http://127.0.0.1:$port/"
    
    Write-Host "Presiona Ctrl+C en esta ventana para apagar el servidor." -ForegroundColor Cyan
    Write-Host ""

    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        # Obtener ruta del archivo solicitado
        $urlPath = $request.Url.LocalPath
        if ($urlPath -eq "/") { $urlPath = "/index.html" }
        
        # Decodificar caracteres especiales de la URL (espacios, etc) sin depender de System.Web
        $urlPath = [System.Uri]::UnescapeDataString($urlPath)
        
        $filePath = Join-Path $localPath $urlPath
        
        if (Test-Path $filePath -PathType Leaf) {
            # Determinar Content-Type (Crítico para que el navegador cargue módulos ES6)
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $contentType = switch ($ext) {
                ".html" { "text/html; charset=utf-8" }
                ".css"  { "text/css; charset=utf-8" }
                ".js"   { "application/javascript; charset=utf-8" }
                ".png"  { "image/png" }
                ".jpg"  { "image/jpeg" }
                ".jpeg" { "image/jpeg" }
                ".svg"  { "image/svg+xml" }
                ".ico"  { "image/x-icon" }
                default { "application/octet-stream" }
            }
            
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $response.ContentType = $contentType
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $errBytes = [System.Text.Encoding]::UTF8.GetBytes("404 - Archivo no encontrado en SandroFinance")
            $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
        }
        $response.Close()
    }
} catch {
    Write-Host "Error en el servidor: $_" -ForegroundColor Red
} finally {
    if ($listener -ne $null) {
        $listener.Stop()
        $listener.Close()
    }
}
