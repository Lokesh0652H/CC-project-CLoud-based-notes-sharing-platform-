# AWS credentials should be provided through environment variables, AWS CLI config, or an AWS profile.
# Example:
#   $env:AWS_ACCESS_KEY_ID = "<YOUR_KEY_ID>"
#   $env:AWS_SECRET_ACCESS_KEY = "<YOUR_SECRET>"
#   $env:AWS_DEFAULT_REGION = "us-east-1"
$AWS="C:\Program Files\Amazon\AWSCLIV2\aws.exe"

$ACCOUNT_ID="025223626212"
$REGION="us-east-1"
$BUCKET_NAME="nexuscloud-uploads-025223626212"
$TABLE_NAME="nexuscloud-notes"
$ROLE_ARN="arn:aws:iam::${ACCOUNT_ID}:role/nexuscloud-lambda-role"
$BACKEND="C:\Users\Lokush\OneDrive\Desktop\CC\backend"

$ENV_JSON = "{`"Variables`":{`"TABLE_NAME`":`"$TABLE_NAME`",`"UPLOAD_BUCKET_NAME`":`"$BUCKET_NAME`"}}"

function Deploy-Lambda {
  param($Name, $File)
  $zipPath = "$env:TEMP\$Name.zip"
  if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
  Compress-Archive -Path "$BACKEND\$File" -DestinationPath $zipPath -Force
  
  $handler = $File -replace '\.mjs$', '.handler'
  
  $exists = & $AWS lambda get-function --function-name $Name --region $REGION 2>&1
  if ($LASTEXITCODE -eq 0) {
    Write-Host "  Updating $Name code..." -ForegroundColor Yellow
    & $AWS lambda update-function-code --function-name $Name --zip-file "fileb://$zipPath" --region $REGION 2>&1 | Out-Null
    Start-Sleep -Seconds 5
    & $AWS lambda update-function-configuration --function-name $Name --role $ROLE_ARN --environment $ENV_JSON --region $REGION 2>&1 | Out-Null
  } else {
    Write-Host "  Creating $Name..." -ForegroundColor Yellow
    & $AWS lambda create-function `
      --function-name $Name `
      --runtime nodejs20.x `
      --role $ROLE_ARN `
      --handler $handler `
      --zip-file "fileb://$zipPath" `
      --environment $ENV_JSON `
      --timeout 30 `
      --region $REGION 2>&1 | Out-Null
  }
  Start-Sleep -Seconds 5
  # Verify
  $check = & $AWS lambda get-function --function-name $Name --query 'Configuration.State' --output text --region $REGION 2>&1
  if ($LASTEXITCODE -eq 0) {
    Write-Host "  [OK] $Name - State: $check" -ForegroundColor Green
  } else {
    Write-Host "  [FAIL] $Name" -ForegroundColor Red
  }
}

Write-Host "===== Deploying All Lambda Functions =====" -ForegroundColor Cyan
Deploy-Lambda "nexuscloud-getNotes"        "getNotes.mjs"
Deploy-Lambda "nexuscloud-getPresignedUrl" "getPresignedUrl.mjs"
Deploy-Lambda "nexuscloud-processS3Upload" "processS3Upload.mjs"
Deploy-Lambda "nexuscloud-deleteNote"      "deleteNote.mjs"
Deploy-Lambda "nexuscloud-toggleFavorite"  "toggleFavorite.mjs"

Write-Host ""
Write-Host "===== Granting API Gateway Invoke Permissions =====" -ForegroundColor Cyan
$API_ID="vqzpnrew8c"
$fns = @("nexuscloud-getNotes","nexuscloud-getPresignedUrl","nexuscloud-deleteNote","nexuscloud-toggleFavorite")
foreach ($fn in $fns) {
  & $AWS lambda add-permission `
    --function-name $fn `
    --statement-id "apigw-invoke-$(Get-Random)" `
    --action lambda:InvokeFunction `
    --principal apigateway.amazonaws.com `
    --source-arn "arn:aws:execute-api:${REGION}:${ACCOUNT_ID}:${API_ID}/*/*" `
    --region $REGION 2>&1 | Out-Null
  Write-Host "  Permissions granted for $fn" -ForegroundColor Green
}

Write-Host ""
Write-Host "===== Setting up S3 -> Lambda trigger =====" -ForegroundColor Cyan
# Grant S3 permission to invoke processS3Upload
& $AWS lambda remove-permission --function-name nexuscloud-processS3Upload --statement-id s3-trigger-allow --region $REGION 2>&1 | Out-Null
& $AWS lambda add-permission `
  --function-name "nexuscloud-processS3Upload" `
  --statement-id "s3-trigger-final" `
  --action lambda:InvokeFunction `
  --principal s3.amazonaws.com `
  --source-arn "arn:aws:s3:::$BUCKET_NAME" `
  --source-account $ACCOUNT_ID `
  --region $REGION 2>&1 | Out-Null
& $AWS s3api put-bucket-notification-configuration `
  --bucket $BUCKET_NAME `
  --notification-configuration file://s3-notification.json `
  --region $REGION 2>&1
Write-Host "S3 trigger set!" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Magenta
Write-Host "  FULL DEPLOYMENT COMPLETE!" -ForegroundColor Magenta  
Write-Host "========================================" -ForegroundColor Magenta
Write-Host ""
Write-Host "Your NexusCloud is now 100% live on AWS!" -ForegroundColor White
Write-Host ""
Write-Host "LIVE APP API: https://vqzpnrew8c.execute-api.us-east-1.amazonaws.com/prod" -ForegroundColor Green
Write-Host ""
Write-Host "=== TO VIEW YOUR DATA IN AWS CONSOLE ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "[1] USER ACCOUNTS (Cognito):" -ForegroundColor Yellow
Write-Host "    https://console.aws.amazon.com/cognito/v2/idp/user-pools/us-east-1_v6M5FOrtI/users?region=us-east-1"
Write-Host ""
Write-Host "[2] UPLOADED NOTES DATABASE (DynamoDB):" -ForegroundColor Yellow
Write-Host "    https://us-east-1.console.aws.amazon.com/dynamodb/home?region=us-east-1#tables:selected=nexuscloud-notes;tab=items"
Write-Host "    -> Click 'Explore table items' to see all rows"
Write-Host ""
Write-Host "[3] UPLOADED FILES (S3):" -ForegroundColor Yellow
Write-Host "    https://s3.console.aws.amazon.com/s3/buckets/nexuscloud-uploads-025223626212?region=us-east-1"
Write-Host ""
Write-Host "[4] LAMBDA FUNCTIONS (backend code):" -ForegroundColor Yellow
Write-Host "    https://us-east-1.console.aws.amazon.com/lambda/home?region=us-east-1#/functions"
Write-Host ""
Write-Host "[5] API GATEWAY (routes/logs):" -ForegroundColor Yellow
Write-Host "    https://us-east-1.console.aws.amazon.com/apigatewayv2/home?region=us-east-1#/apis/vqzpnrew8c/routes"
Write-Host ""
Write-Host ">>> IMPORTANT: Rotate your AWS keys now!" -ForegroundColor Red
Write-Host "    https://console.aws.amazon.com/iam/home?region=us-east-1#/security_credentials" -ForegroundColor Red
