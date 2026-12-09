<#
.SYNOPSIS
  Deploys the SalesOps reports to a Reporting Services server.

.DESCRIPTION
  Uses the ReportingServicesTools PowerShell module (Install-Module ReportingServicesTools).
  Creates the folder, uploads the shared data source and every .rdl, then points
  each report at the shared data source.

.EXAMPLE
  .\deploy.ps1 -ReportServerUri http://localhost/ReportServer -SqlServer localhost
#>
param(
    [string] $ReportServerUri = 'http://localhost/ReportServer',
    [string] $Folder = 'SalesOps Reports',
    [string] $SqlServer = 'localhost',
    [string] $Database = 'SalesOps'
)

$ErrorActionPreference = 'Stop'
Import-Module ReportingServicesTools

$root = "/$Folder"
if (-not (Get-RsFolderContent -ReportServerUri $ReportServerUri -RsFolder '/' | Where-Object Name -eq $Folder)) {
    New-RsFolder -ReportServerUri $ReportServerUri -RsFolder '/' -FolderName $Folder | Out-Null
}

# Shared data source (Windows authentication; switch to a SQL login such as ssrs_reader if needed).
New-RsDataSource -ReportServerUri $ReportServerUri -RsFolder $root -Name 'SalesOps' `
    -Extension 'SQL' -ConnectionString "Data Source=$SqlServer;Initial Catalog=$Database" `
    -CredentialRetrieval 'Integrated' -Overwrite | Out-Null

Get-ChildItem "$PSScriptRoot\reports\*.rdl" | ForEach-Object {
    Write-RsCatalogItem -ReportServerUri $ReportServerUri -Path $_.FullName -RsFolder $root -Overwrite | Out-Null
    $reportPath = "$root/$($_.BaseName)"
    Get-RsItemDataSource -ReportServerUri $ReportServerUri -RsItem $reportPath | ForEach-Object {
        Set-RsDataSourceReference -ReportServerUri $ReportServerUri -Path $reportPath `
            -DataSourceName $_.Name -DataSourcePath "$root/SalesOps"
    }
    Write-Host "Deployed $reportPath"
}
