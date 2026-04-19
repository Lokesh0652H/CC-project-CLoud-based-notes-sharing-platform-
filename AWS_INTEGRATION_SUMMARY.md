# AWS Integration Summary — NexusCloud Live Deployment

## 🚀 Live Deployment Status

> **All services are ACTIVE and running on AWS.**

### 🔗 Quick Access — AWS Console Links

| Service | Direct Console Link |
|---------|-------------------|
| 👤 **Cognito Users** | [View registered users →](https://console.aws.amazon.com/cognito/v2/idp/user-pools/us-east-1_v6M5FOrtI/users?region=us-east-1) |
| 📋 **DynamoDB (Notes DB)** | [Explore table items →](https://us-east-1.console.aws.amazon.com/dynamodb/home?region=us-east-1#tables:selected=nexuscloud-notes;tab=items) |
| 📁 **S3 (Uploaded Files)** | [Browse bucket →](https://s3.console.aws.amazon.com/s3/buckets/nexuscloud-uploads-025223626212?region=us-east-1) |
| ⚡ **Lambda Functions** | [View all functions →](https://us-east-1.console.aws.amazon.com/lambda/home?region=us-east-1#/functions) |
| 🔗 **API Gateway Routes** | [View routes →](https://us-east-1.console.aws.amazon.com/apigatewayv2/home?region=us-east-1#/apis/vqzpnrew8c/routes) |
| 📊 **CloudWatch Logs** | [View logs →](https://us-east-1.console.aws.amazon.com/cloudwatch/home?region=us-east-1#logsV2:log-groups) |
| 🔐 **IAM Role** | [View nexuscloud-lambda-role →](https://console.aws.amazon.com/iam/home?region=us-east-1#/roles/nexuscloud-lambda-role) |
| 🔑 **Rotate API Keys** | [Security credentials →](https://console.aws.amazon.com/iam/home#/security_credentials) |

---

## 🌐 Live Endpoints

```
API Base URL:  https://vqzpnrew8c.execute-api.us-east-1.amazonaws.com/prod

GET    /notes              → Fetch all notes for current user
POST   /notes/presign      → Generate S3 pre-signed upload URL
DELETE /notes/{id}         → Delete a note and its S3 file
PUT    /notes/{id}/favorite → Toggle favorite status
```

---

## 📦 Deployed Resources

### AWS Account: `025223626212` | Region: `us-east-1`

| Resource | Name / ID |
|----------|-----------|
| Cognito User Pool | `us-east-1_v6M5FOrtI` |
| Cognito Client ID | `opr2o9kj0q80us99q5c24u4b9` |
| API Gateway ID | `vqzpnrew8c` |
| DynamoDB Table | `nexuscloud-notes` |
| S3 Bucket | `nexuscloud-uploads-025223626212` |
| IAM Role | `nexuscloud-lambda-role` |

---

## ⚡ Lambda Functions

| Function Name | Purpose | Trigger |
|--------------|---------|---------|
| `nexuscloud-getNotes` | Fetch user notes from DynamoDB + sign S3 URLs | API Gateway GET /notes |
| `nexuscloud-getPresignedUrl` | Generate secure S3 upload URL | API Gateway POST /notes/presign |
| `nexuscloud-processS3Upload` | On S3 upload → save metadata to DynamoDB | S3 ObjectCreated event |
| `nexuscloud-deleteNote` | Delete from S3 + DynamoDB | API Gateway DELETE /notes/{id} |
| `nexuscloud-toggleFavorite` | Update isFavorite flag in DynamoDB | API Gateway PUT /notes/{id}/favorite |

---

## 🗂 How to View Your Data

### See uploaded notes in DynamoDB:
1. Click the [DynamoDB link](https://us-east-1.console.aws.amazon.com/dynamodb/home?region=us-east-1#tables:selected=nexuscloud-notes;tab=items) above
2. Click **"Explore table items"**
3. Each row = one uploaded note (`userId`, `noteId`, `title`, `subject`, `fileKey`, etc.)

### See uploaded files in S3:
1. Click the [S3 link](https://s3.console.aws.amazon.com/s3/buckets/nexuscloud-uploads-025223626212?region=us-east-1) above
2. Files are organized under `user-uploads/{userId}/`

### See registered users in Cognito:
1. Click the [Cognito link](https://console.aws.amazon.com/cognito/v2/idp/user-pools/us-east-1_v6M5FOrtI/users?region=us-east-1) above
2. You'll see all accounts, their email verification status, and creation date

### Monitor Lambda logs:
1. Click the [CloudWatch link](https://us-east-1.console.aws.amazon.com/cloudwatch/home?region=us-east-1#logsV2:log-groups) above
2. Filter log groups by `/aws/lambda/nexuscloud-*`
3. Open a log stream to see real-time execution logs and errors

---

## 🏗 Architecture Overview

```
Browser (React + Vite)
    │
    ├── Auth: AWS Cognito (JWT tokens)
    │
    ├── Upload Flow:
    │     POST /notes/presign → Lambda → Pre-signed S3 URL
    │     PUT <presigned-url> → Direct to S3
    │     S3 ObjectCreated → Lambda processS3Upload → DynamoDB
    │
    ├── Fetch Notes:
    │     GET /notes → Lambda → DynamoDB Query + Re-sign S3 URLs
    │
    └── Note Actions:
          DELETE /notes/{id} → Lambda → S3 Delete + DynamoDB Delete
          PUT /notes/{id}/favorite → Lambda → DynamoDB Update
```

---

## 💰 Cost (AWS Free Tier)

All resources are designed to stay within Free Tier:
- **Lambda**: 1M requests/month free
- **DynamoDB**: 25 GB + 25 RCU/WCU free
- **S3**: 5 GB storage free
- **Cognito**: 50,000 MAU free
- **API Gateway**: 1M calls/month free (first 12 months)

---

## 🔒 Security Checklist

- [x] IAM Role with least-privilege (only S3, DynamoDB, CloudWatch access)
- [x] Cognito JWT token validation on all API routes
- [x] S3 CORS configured for frontend origin
- [x] Pre-signed URLs expire in 5 minutes (upload) / 1 hour (download)
- [ ] **⚠️ Rotate your AWS Access Keys immediately** — they were shared in chat
  - Go to: https://console.aws.amazon.com/iam/home#/security_credentials
