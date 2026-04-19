import fs from 'fs';
import path from 'path';
import { LambdaClient, CreateFunctionCommand, AddPermissionCommand, GetFunctionCommand } from "@aws-sdk/client-lambda";
import { APIGatewayClient, CreateRestApiCommand, CreateResourceCommand, CreateMethodCommand, CreateIntegrationCommand, CreateDeploymentCommand, CreateStageCommand } from "@aws-sdk/client-api-gateway";

const lambda = new LambdaClient({
  region: "us-east-1",
  // Credentials are loaded from environment variables, AWS shared config, or the default AWS credential provider chain.
});

const apiGateway = new APIGatewayClient({
  region: "us-east-1",
  // Credentials are loaded from environment variables, AWS shared config, or the default AWS credential provider chain.
});

const run = async () => {
  console.log('Deploying Lambda functions to API Gateway...');

  try {
    // Read Lambda function files
    const lambdaFunctions = [
      {
        name: 'generateSummary',
        handler: 'generateSummary.handler',
        file: '../backend/generateSummary.mjs'
      },
      {
        name: 'getNotes',
        handler: 'getNotes.handler', 
        file: '../backend/getNotes.mjs'
      },
      {
        name: 'deleteNote',
        handler: 'deleteNote.handler',
        file: '../backend/deleteNote.mjs'
      },
      {
        name: 'toggleFavorite',
        handler: 'toggleFavorite.handler',
        file: '../backend/toggleFavorite.mjs'
      },
      {
        name: 'getPresignedUrl',
        handler: 'getPresignedUrl.handler',
        file: '../backend/getPresignedUrl.mjs'
      },
      {
        name: 'processS3Upload',
        handler: 'processS3Upload.handler',
        file: '../backend/processS3Upload.mjs'
      }
    ];

    // Deploy each Lambda function
    for (const func of lambdaFunctions) {
      console.log(`Deploying ${func.name}...`);
      
      const functionCode = fs.readFileSync(func.file, 'utf8');
      
      // Create or update function
      try {
        await lambda.send(new CreateFunctionCommand({
          FunctionName: func.name,
          Runtime: 'nodejs18.x',
          Role: 'arn:aws:iam::025223626212:role/lambda-execution-role', // You may need to create this role
          Handler: func.handler,
          Code: { ZipFile: functionCode },
          Timeout: 30,
          MemorySize: 512,
          Environment: {
            Variables: {
              AWS_REGION: 'us-east-1'
            }
          }
        }));
        console.log(`✅ ${func.name} deployed successfully`);
      } catch (error) {
        if (error.name === 'ResourceConflictException') {
          console.log(`ℹ️ ${func.name} already exists, updating...`);
          // Update existing function
          const updateCommand = {
            FunctionName: func.name,
            Runtime: 'nodejs18.x',
            Handler: func.handler,
            Code: { ZipFile: functionCode },
            Timeout: 30,
            MemorySize: 512
          };
          await lambda.send(updateCommand);
          console.log(`✅ ${func.name} updated successfully`);
        } else {
          console.error(`❌ Error deploying ${func.name}:`, error);
        }
      }
    }

    console.log('\n🎉 All Lambda functions deployed!');
    console.log('📝 Next: Create API Gateway integration manually from AWS Console');
    console.log('🔗 API Gateway URL: https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/prod');

  } catch (error) {
    console.error('Deployment failed:', error);
  }
};

run();
