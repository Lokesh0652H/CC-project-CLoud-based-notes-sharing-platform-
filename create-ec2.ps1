# AWS credentials should be provided through environment variables, AWS CLI config, or an AWS profile.
# Example:
#   $env:AWS_ACCESS_KEY_ID = "<YOUR_KEY_ID>"
#   $env:AWS_SECRET_ACCESS_KEY = "<YOUR_SECRET>"
#   $env:AWS_DEFAULT_REGION = "us-east-1"
$AWS="C:\Program Files\Amazon\AWSCLIV2\aws.exe"

$REGION="us-east-1"
$KEY_NAME="nexuscloud-ec2-key"
$KEY_FILE="C:\Users\Lokush\OneDrive\Desktop\CC\nexuscloud-ec2-key.pem"
$SG_NAME="nexuscloud-sg"
$INSTANCE_NAME="nexuscloud-frontend"

Write-Host "===== STEP 1: Create EC2 Key Pair =====" -ForegroundColor Cyan
if (Test-Path $KEY_FILE) {
  Write-Host "Key file already exists, skipping creation." -ForegroundColor Yellow
} else {
  $keyMaterial = & $AWS ec2 create-key-pair `
    --key-name $KEY_NAME `
    --query 'KeyMaterial' `
    --output text `
    --region $REGION 2>&1
  if ($LASTEXITCODE -eq 0) {
    Set-Content -Path $KEY_FILE -Value $keyMaterial -NoNewline
    Write-Host "Key pair created: $KEY_FILE" -ForegroundColor Green
  } else {
    Write-Host "Key pair may already exist on AWS - trying to use existing key file." -ForegroundColor Yellow
  }
}

Write-Host "===== STEP 2: Create Security Group =====" -ForegroundColor Cyan
$sgResult = & $AWS ec2 create-security-group `
  --group-name $SG_NAME `
  --description "NexusCloud Frontend Security Group" `
  --region $REGION 2>&1
  
$SG_ID = ""
if ($LASTEXITCODE -eq 0) {
  $SG_ID = ($sgResult | ConvertFrom-Json).GroupId
  Write-Host "Security Group created: $SG_ID" -ForegroundColor Green
} else {
  # Get existing SG ID
  $SG_ID = (& $AWS ec2 describe-security-groups `
    --filters "Name=group-name,Values=$SG_NAME" `
    --query 'SecurityGroups[0].GroupId' --output text --region $REGION 2>&1).Trim()
  Write-Host "Using existing Security Group: $SG_ID" -ForegroundColor Yellow
}

# Allow SSH (22), HTTP (80), HTTPS (443)
Write-Host "Adding firewall rules..." -ForegroundColor Yellow
& $AWS ec2 authorize-security-group-ingress --group-id $SG_ID --protocol tcp --port 22   --cidr 0.0.0.0/0 --region $REGION 2>&1 | Out-Null
& $AWS ec2 authorize-security-group-ingress --group-id $SG_ID --protocol tcp --port 80   --cidr 0.0.0.0/0 --region $REGION 2>&1 | Out-Null
& $AWS ec2 authorize-security-group-ingress --group-id $SG_ID --protocol tcp --port 443  --cidr 0.0.0.0/0 --region $REGION 2>&1 | Out-Null
Write-Host "Security group rules added." -ForegroundColor Green

Write-Host "===== STEP 3: Launch EC2 t2.micro Instance =====" -ForegroundColor Cyan
# Amazon Linux 2023 AMI (us-east-1 free tier)
$AMI_ID = (& $AWS ec2 describe-images `
  --owners amazon `
  --filters "Name=name,Values=al2023-ami-*-x86_64" "Name=state,Values=available" `
  --query 'sort_by(Images, &CreationDate)[-1].ImageId' `
  --output text --region $REGION 2>&1).Trim()
Write-Host "Using AMI: $AMI_ID" -ForegroundColor White

$USER_DATA = @'
#!/bin/bash
yum update -y
yum install -y nginx
systemctl enable nginx
systemctl start nginx
# Create web root for the app
mkdir -p /usr/share/nginx/html
chmod 755 /usr/share/nginx/html
'@
$encodedUserData = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($USER_DATA))

$instanceResult = & $AWS ec2 run-instances `
  --image-id $AMI_ID `
  --count 1 `
  --instance-type t3.micro `
  --key-name $KEY_NAME `
  --security-group-ids $SG_ID `
  --user-data $encodedUserData `
  --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=$INSTANCE_NAME}]" `
  --region $REGION 2>&1

if ($LASTEXITCODE -ne 0) {
  Write-Host "ERROR launching instance: $instanceResult" -ForegroundColor Red
  exit 1
}

$INSTANCE_ID = ($instanceResult | ConvertFrom-Json).Instances[0].InstanceId
Write-Host "Instance launched: $INSTANCE_ID" -ForegroundColor Green
Write-Host "Waiting for instance to be RUNNING (may take 60-90 seconds)..." -ForegroundColor Yellow

& $AWS ec2 wait instance-running --instance-ids $INSTANCE_ID --region $REGION 2>&1 | Out-Null
Write-Host "Instance is RUNNING!" -ForegroundColor Green

$PUBLIC_IP = (& $AWS ec2 describe-instances `
  --instance-ids $INSTANCE_ID `
  --query 'Reservations[0].Instances[0].PublicIpAddress' `
  --output text --region $REGION 2>&1).Trim()
Write-Host "Public IP: $PUBLIC_IP" -ForegroundColor Cyan

# Save instance info for next step
$info = @{ InstanceId=$INSTANCE_ID; PublicIp=$PUBLIC_IP; SgId=$SG_ID; KeyFile=$KEY_FILE }
$info | ConvertTo-Json | Set-Content "C:\Users\Lokush\OneDrive\Desktop\CC\ec2-info.json"

Write-Host ""
Write-Host "========================================" -ForegroundColor Magenta
Write-Host "EC2 Instance Ready!" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta
Write-Host "Instance ID: $INSTANCE_ID" -ForegroundColor White
Write-Host "Public IP:   $PUBLIC_IP" -ForegroundColor White
Write-Host "Key File:    $KEY_FILE" -ForegroundColor White
Write-Host ""
Write-Host "Waiting 30 more seconds for Nginx to finish installing..." -ForegroundColor Yellow
Start-Sleep -Seconds 30
Write-Host "DONE! Now run: deploy-to-ec2.ps1 to build and upload the frontend." -ForegroundColor Green
