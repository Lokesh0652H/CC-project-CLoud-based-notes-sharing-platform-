# AWS credentials should be provided through environment variables, AWS CLI config, or an AWS profile.
# Example:
#   $env:AWS_ACCESS_KEY_ID = "<YOUR_KEY_ID>"
#   $env:AWS_SECRET_ACCESS_KEY = "<YOUR_SECRET>"
#   $env:AWS_DEFAULT_REGION = "us-east-1"
$AWS="C:\Program Files\Amazon\AWSCLIV2\aws.exe"

$ACCOUNT_ID="025223626212"
$REGION="us-east-1"
$BUCKET_NAME="nexuscloud-uploads-$ACCOUNT_ID"
$TABLE_NAME="nexuscloud-notes"
$ROLE_NAME="nexuscloud-lambda-role"
$ROLE_ARN="arn:aws:iam::${ACCOUNT_ID}:role/$ROLE_NAME"
$USER_POOL_ID="us-east-1_v6M5FOrtI"

Write-Host "===== STEP 1: Creating S3 Bucket =====" -ForegroundColor Cyan
& $AWS s3api create-bucket --bucket $BUCKET_NAME --region $REGION 2>&1
& $AWS s3api put-bucket-cors --bucket $BUCKET_NAME --cors-configuration '{
  "CORSRules": [{
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET","PUT","POST","DELETE","HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"]
  }]
}' 2>&1
Write-Host "S3 Bucket done: $BUCKET_NAME" -ForegroundColor Green

Write-Host "===== STEP 2: Creating DynamoDB Table =====" -ForegroundColor Cyan
& $AWS dynamodb create-table `
  --table-name $TABLE_NAME `
  --attribute-definitions AttributeName=userId,AttributeType=S AttributeName=noteId,AttributeType=S `
  --key-schema AttributeName=userId,KeyType=HASH AttributeName=noteId,KeyType=RANGE `
  --billing-mode PAY_PER_REQUEST `
  --region $REGION 2>&1
Write-Host "DynamoDB table done: $TABLE_NAME" -ForegroundColor Green

Write-Host "===== STEP 3: Creating IAM Role for Lambda =====" -ForegroundColor Cyan
$TRUST_POLICY = '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
& $AWS iam create-role --role-name $ROLE_NAME --assume-role-policy-document $TRUST_POLICY 2>&1
& $AWS iam attach-role-policy --role-name $ROLE_NAME --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole 2>&1
& $AWS iam attach-role-policy --role-name $ROLE_NAME --policy-arn arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess 2>&1
& $AWS iam attach-role-policy --role-name $ROLE_NAME --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess 2>&1
Write-Host "IAM Role done. Waiting 15s for propagation..." -ForegroundColor Green
Start-Sleep -Seconds 15

# Helper to zip and deploy a Lambda
function Deploy-Lambda {
  param($FunctionName, $Handler, $FilePath, $EnvVars)
  
  Write-Host "  Deploying $FunctionName..." -ForegroundColor Yellow
  $zipPath = "$env:TEMP\$FunctionName.zip"
  
  # Create zip using Compress-Archive
  if (Test-Path $zipPath) { Remove-Item $zipPath }
  Compress-Archive -Path $FilePath -DestinationPath $zipPath -Force
  
  # Check if function exists
  $exists = & $AWS lambda get-function --function-name $FunctionName 2>&1
  if ($LASTEXITCODE -eq 0) {
    & $AWS lambda update-function-code --function-name $FunctionName --zip-file "fileb://$zipPath" 2>&1 | Out-Null
    & $AWS lambda update-function-configuration --function-name $FunctionName --environment "Variables=$EnvVars" 2>&1 | Out-Null
  } else {
    & $AWS lambda create-function `
      --function-name $FunctionName `
      --runtime nodejs20.x `
      --role $ROLE_ARN `
      --handler $Handler `
      --zip-file "fileb://$zipPath" `
      --environment "Variables=$EnvVars" `
      --timeout 30 `
      --region $REGION 2>&1 | Out-Null
  }
  Start-Sleep -Seconds 3
  Write-Host "  $FunctionName deployed!" -ForegroundColor Green
}

$ENV_VARS = "{TABLE_NAME=$TABLE_NAME,UPLOAD_BUCKET_NAME=$BUCKET_NAME}"

Write-Host "===== STEP 4: Deploying Lambda Functions =====" -ForegroundColor Cyan
Deploy-Lambda "nexuscloud-getNotes"        "getNotes.handler"        "C:\Users\Lokush\OneDrive\Desktop\CC\backend\getNotes.mjs"        $ENV_VARS
Deploy-Lambda "nexuscloud-getPresignedUrl" "getPresignedUrl.handler" "C:\Users\Lokush\OneDrive\Desktop\CC\backend\getPresignedUrl.mjs" $ENV_VARS
Deploy-Lambda "nexuscloud-processS3Upload" "processS3Upload.handler" "C:\Users\Lokush\OneDrive\Desktop\CC\backend\processS3Upload.mjs" $ENV_VARS
Deploy-Lambda "nexuscloud-deleteNote"      "deleteNote.handler"      "C:\Users\Lokush\OneDrive\Desktop\CC\backend\deleteNote.mjs"      $ENV_VARS
Deploy-Lambda "nexuscloud-toggleFavorite"  "toggleFavorite.handler"  "C:\Users\Lokush\OneDrive\Desktop\CC\backend\toggleFavorite.mjs"  $ENV_VARS

Write-Host "===== STEP 5: Creating API Gateway (HTTP API) =====" -ForegroundColor Cyan
$API_RESULT = & $AWS apigatewayv2 create-api `
  --name "nexuscloud-api" `
  --protocol-type HTTP `
  --cors-configuration 'AllowOrigins=*,AllowHeaders=*,AllowMethods=GET,POST,PUT,DELETE,OPTIONS' `
  --region $REGION 2>&1
$API_ID = ($API_RESULT | ConvertFrom-Json).ApiId
Write-Host "API ID: $API_ID" -ForegroundColor Green

# Create Cognito Authorizer
Write-Host "  Creating Cognito Authorizer..." -ForegroundColor Yellow
$AUTH_RESULT = & $AWS apigatewayv2 create-authorizer `
  --api-id $API_ID `
  --authorizer-type JWT `
  --identity-source '$request.header.Authorization' `
  --name "CognitoAuth" `
  --jwt-configuration "Audience=opr2o9kj0q80us99q5c24u4b9,Issuer=https://cognito-idp.$REGION.amazonaws.com/$USER_POOL_ID" `
  --region $REGION 2>&1
$AUTH_ID = ($AUTH_RESULT | ConvertFrom-Json).AuthorizerId
Write-Host "  Authorizer ID: $AUTH_ID" -ForegroundColor Green

# Helper to add route + integration
function Add-Route {
  param($Method, $Path, $FunctionName)
  $FUNC_ARN = "arn:aws:lambda:${REGION}:${ACCOUNT_ID}:function:$FunctionName"
  
  $INT = & $AWS apigatewayv2 create-integration `
    --api-id $API_ID `
    --integration-type AWS_PROXY `
    --integration-uri $FUNC_ARN `
    --payload-format-version "2.0" `
    --region $REGION 2>&1
  $INT_ID = ($INT | ConvertFrom-Json).IntegrationId
  
  & $AWS apigatewayv2 create-route `
    --api-id $API_ID `
    --route-key "$Method $Path" `
    --authorization-type JWT `
    --authorizer-id $AUTH_ID `
    --target "integrations/$INT_ID" `
    --region $REGION 2>&1 | Out-Null
  
  # Grant Lambda permission
  & $AWS lambda add-permission `
    --function-name $FunctionName `
    --statement-id "apigateway-${Method}-${Path}" `
    --action lambda:InvokeFunction `
    --principal apigateway.amazonaws.com `
    --source-arn "arn:aws:execute-api:${REGION}:${ACCOUNT_ID}:${API_ID}/*/*" `
    --region $REGION 2>&1 | Out-Null
    
  Write-Host "  Route: $Method $Path -> $FunctionName" -ForegroundColor Green
}

Write-Host "  Adding API routes..." -ForegroundColor Yellow
Add-Route "GET"    "/notes"              "nexuscloud-getNotes"
Add-Route "POST"   "/notes/presign"      "nexuscloud-getPresignedUrl"
Add-Route "DELETE" "/notes/{id}"         "nexuscloud-deleteNote"
Add-Route "PUT"    "/notes/{id}/favorite" "nexuscloud-toggleFavorite"

# Deploy to prod stage
& $AWS apigatewayv2 create-stage `
  --api-id $API_ID `
  --stage-name prod `
  --auto-deploy `
  --region $REGION 2>&1 | Out-Null

$API_URL = "https://$API_ID.execute-api.$REGION.amazonaws.com/prod"
Write-Host "API URL: $API_URL" -ForegroundColor Green

Write-Host "===== STEP 6: S3 Trigger for processS3Upload =====" -ForegroundColor Cyan
$PROCESS_ARN = "arn:aws:lambda:${REGION}:${ACCOUNT_ID}:function:nexuscloud-processS3Upload"
& $AWS lambda add-permission `
  --function-name "nexuscloud-processS3Upload" `
  --statement-id "s3-trigger" `
  --action lambda:InvokeFunction `
  --principal s3.amazonaws.com `
  --source-arn "arn:aws:s3:::$BUCKET_NAME" `
  --region $REGION 2>&1 | Out-Null

$NOTIF_CONFIG = "{""LambdaFunctionConfigurations"":[{""LambdaFunctionArn"":""$PROCESS_ARN"",""Events"":[""s3:ObjectCreated:*""]}]}"
& $AWS s3api put-bucket-notification-configuration `
  --bucket $BUCKET_NAME `
  --notification-configuration $NOTIF_CONFIG 2>&1
Write-Host "S3 trigger configured!" -ForegroundColor Green

Write-Host "===== STEP 7: Updating aws.config.js =====" -ForegroundColor Cyan
$CONFIG_CONTENT = @"
// Auto-generated by deploy.ps1 - DO NOT EDIT MANUALLY

export const AWS_CONFIG = {
  Auth: {
    Cognito: {
      userPoolId: 'us-east-1_v6M5FOrtI',
      userPoolClientId: 'opr2o9kj0q80us99q5c24u4b9',
    }
  },
  API: {
    baseUrl: '$API_URL'
  }
};
"@
Set-Content -Path "C:\Users\Lokush\OneDrive\Desktop\CC\frontend\src\config\aws.config.js" -Value $CONFIG_CONTENT
Write-Host "aws.config.js updated with real API URL!" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Magenta
Write-Host "  DEPLOYMENT COMPLETE!" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta
Write-Host "S3 Bucket:   $BUCKET_NAME" -ForegroundColor White
Write-Host "DynamoDB:    $TABLE_NAME" -ForegroundColor White
Write-Host "API URL:     $API_URL" -ForegroundColor White
Write-Host "API ID:      $API_ID" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Magenta
Write-Host ""
Write-Host "HOW TO VIEW YOUR DATA:" -ForegroundColor Cyan
Write-Host "  DynamoDB: https://console.aws.amazon.com/dynamodb/home?region=us-east-1#tables:selected=$TABLE_NAME" -ForegroundColor White
Write-Host "  S3 Files: https://s3.console.aws.amazon.com/s3/buckets/$BUCKET_NAME" -ForegroundColor White
Write-Host "  Lambda:   https://console.aws.amazon.com/lambda/home?region=us-east-1#/functions" -ForegroundColor White
Write-Host "  API GW:   https://console.aws.amazon.com/apigatewayv2/home?region=us-east-1#/apis/$API_ID/routes" -ForegroundColor White
Write-Host "  Cognito:  https://console.aws.amazon.com/cognito/v2/idp/user-pools/$USER_POOL_ID/users?region=us-east-1" -ForegroundColor White
