param([Parameter(Mandatory=$true)][string]$PlantUmlJar)
$ErrorActionPreference = "Stop"
$jar = (Resolve-Path $PlantUmlJar).Path
$base = Join-Path $PSScriptRoot "../docs/uml"
Get-ChildItem $base -Recurse -Filter *.puml | ForEach-Object {
  & java -jar $jar -failfast2 -tsvg $_.FullName
  if ($LASTEXITCODE -ne 0) { throw "PlantUML failed: $($_.FullName)" }
}
