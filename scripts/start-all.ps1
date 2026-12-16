# 学生成绩管理系统 一键启动脚本
# 用法：powershell -ExecutionPolicy Bypass -File scripts\start-all.ps1
# 前置：MySQL 8.0 运行于 127.0.0.1:3306（root/123456）；Redis 运行于 127.0.0.1:6379（可选，故障自动降级）

$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$MySQL = 'D:\Software\MySQL80\bin\mysql.exe'
Set-Location $ProjectRoot

Write-Host '==> [1/3] 校验 MySQL 与数据库 studentmanager ...'
if (-not (Test-Path $MySQL)) { throw "未找到 MySQL 客户端：$MySQL，请按本机路径修改脚本。" }
& $MySQL -uroot -p123456 -h127.0.0.1 -e 'USE studentmanager; SELECT COUNT(*) AS students FROM s_student;' 2>$null
if ($LASTEXITCODE -ne 0) { throw '数据库不可用，请先执行 sql.sql 建库脚本。' }

Write-Host '==> [2/3] 打包（跳过测试，测试请单独执行 mvn test）...'
mvn clean package -DskipTests -q
if ($LASTEXITCODE -ne 0) { throw 'Maven 打包失败。' }

Write-Host '==> [3/3] 启动应用（端口 8081）...'
$jar = Get-ChildItem target\studentmanager-*.jar | Select-Object -First 1
Write-Host "启动：$($jar.FullName)"
java -jar $jar.FullName --server.port=8081
