#Requires -Version 7
<#
.SYNOPSIS
    Appends an MD5 content hash (?v=<hash>, URL-safe base64) to image, video, script and stylesheet references in the built HTML so the
    assets can be cached as immutable.

.DESCRIPTION
    Rewrites src/href/poster/data-src attributes in _site/**/*.html that point at local image,
    video, .js or .css files. Files are not renamed, so existing links keep working. docs-md/ is skipped so
    the agent-facing markdown keeps clean URLs.
#>
param(
    [string] $SiteRoot = (Join-Path $PSScriptRoot '..' '_site')
)

$SiteRoot = (Resolve-Path $SiteRoot).Path
# Note: scripts loaded at runtime from JS (e.g. styles/search-worker.min.js) are not rewritten.
$extensions = 'png|jpe?g|gif|svg|webp|ico|mp4|webm|mov|js|css'
$hashCache = @{}

function Get-AssetHash([string] $path) {
    if (-not $hashCache.ContainsKey($path)) {
        $hashCache[$path] = if (Test-Path -LiteralPath $path -PathType Leaf) {
            # MD5 of the raw bytes, URL-safe base64 without padding (22 chars). Used for cache-busting only, not security.
            $stream = [IO.File]::OpenRead($path)
            try { $digest = [Security.Cryptography.MD5]::HashData($stream) } finally { $stream.Dispose() }
            [Convert]::ToBase64String($digest).TrimEnd('=').Replace('+', '-').Replace('/', '_')
        } else { $null }
    }
    return $hashCache[$path]
}

$pattern = '(?<attr>\b(?:src|href|poster|data-src)=")(?<url>[^"#?]+\.(?:' + $extensions + '))(?<rest>[?#][^"]*)?"'
$pageCount = 0
$refCount = 0

Get-ChildItem -Path $SiteRoot -Recurse -File -Filter *.html |
    Where-Object { $_.FullName -notlike (Join-Path $SiteRoot 'docs-md' '*') } |
    ForEach-Object {
        $page = $_
        $pageDir = $page.DirectoryName
        $text = [IO.File]::ReadAllText($page.FullName)
        $changed = $false

        $new = [regex]::Replace($text, $pattern, {
            param($m)
            $url = $m.Groups['url'].Value
            if ($url -match '^(?:[a-z][a-z0-9+.-]*:|//)') { return $m.Value }   # external / data: URLs
            $decoded = [Uri]::UnescapeDataString($url)
            $file = if ($decoded.StartsWith('/')) { Join-Path $SiteRoot $decoded.TrimStart('/') } else { Join-Path $pageDir $decoded }
            $hash = Get-AssetHash ([IO.Path]::GetFullPath($file))
            if (-not $hash) { return $m.Value }
            $script:refCount++
            $rest = $m.Groups['rest'].Value
            $frag = if ($rest -match '(#.*)$') { $Matches[1] } else { '' }
            return $m.Groups['attr'].Value + $url + '?v=' + $hash + $frag + '"'
        })

        if ($new -ne $text) {
            [IO.File]::WriteAllText($page.FullName, $new)
            $pageCount++
        }
    }

Write-Host "Fingerprinted $refCount asset references across $pageCount HTML files."
