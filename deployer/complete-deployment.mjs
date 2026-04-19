import fs from 'fs';
import { IAMClient, CreateRoleCommand, AttachRolePolicyCommand, GetRoleCommand } from "@aws-sdk/client-iam";
import { LambdaClient, CreateFunctionCommand, GetFunctionCommand, UpdateFunctionCodeCommand } from "@aws-sdk/client-lambda";
import { APIGatewayClient, CreateRestApiCommand, CreateResourceCommand, PutMethodCommand, PutIntegrationCommand, CreateDeploymentCommand, CreateStageCommand, GetRestApisCommand } from "@aws-sdk/client-api-gateway";

const iam = new IAMClient({
  region: "us-east-1",
  // Credentials are loaded from environment variables, AWS shared config, or the default AWS credential provider chain.
});

const lambda = new LambdaClient({
  region: "us-east-1",
  // Credentials are loaded from environment variables, AWS shared config, or the default AWS credential provider chain.
});

const apiGateway = new APIGatewayClient({
  region: "us-east-1",
  // Credentials are loaded from environment variables, AWS shared config, or the default AWS credential provider chain.
});

const run = async () => {
  console.log('=== COMPLETE AWS DEPLOYMENT ===');
  
  try {
    // STEP 1: Create IAM Role
    console.log('\n1. Creating IAM Role for Lambda...');
    let roleArn;
    
    try {
      const roleResponse = await iam.send(new CreateRoleCommand({
        RoleName: 'lambda-execution-role',
        AssumeRolePolicyDocument: JSON.stringify({
          Version: '2012-10-17',
          Statement: [{
            Effect: 'Allow',
            Principal: { Service: 'lambda.amazonaws.com' },
            Action: 'sts:AssumeRole'
          }]
        })
      }));
      
      roleArn = roleResponse.Role.Arn;
      console.log('   Role created:', roleArn);
      
      // Wait for role to be ready
      await new Promise(resolve => setTimeout(resolve, 10000));
      
      // Attach policies
      await iam.send(new AttachRolePolicyCommand({
        RoleName: 'lambda-execution-role',
        PolicyArn: 'arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole'
      }));
      
      await iam.send(new AttachRolePolicyCommand({
        RoleName: 'lambda-execution-role',
        PolicyArn: 'arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess'
      }));
      
      await iam.send(new AttachRolePolicyCommand({
        RoleName: 'lambda-execution-role',
        PolicyArn: 'arn:aws:iam::aws:policy/AWSBedrockFullAccess'
      }));
      
      console.log('   Policies attached to role');
      
    } catch (error) {
      if (error.name === 'EntityAlreadyExistsException') {
        console.log('   Role already exists, getting ARN...');
        const getRole = await iam.send(new GetRoleCommand({ RoleName: 'lambda-execution-role' }));
        roleArn = getRole.Role.Arn;
      } else {
        throw error;
      }
    }
    
    // STEP 2: Deploy Lambda Function
    console.log('\n2. Deploying Lambda Function...');
    const zipBuffer = fs.readFileSync('../backend/generateSummary.zip');
    
    try {
      await lambda.send(new CreateFunctionCommand({
        FunctionName: 'generateSummary',
        Runtime: 'nodejs18.x',
        Role: roleArn,
        Handler: 'generateSummary.handler',
        Code: { ZipFile: zipBuffer },
        Timeout: 30,
        MemorySize: 512
      }));
      console.log('   Lambda function created successfully');
    } catch (error) {
      if (error.name === 'ResourceConflictException') {
        console.log('   Lambda function already exists, updating code...');
        await lambda.send(new UpdateFunctionCodeCommand({
          FunctionName: 'generateSummary',
          ZipFile: zipBuffer
        }));
        console.log('   Lambda function updated successfully');
      } else {
        throw error;
      }
    }
    
    // STEP 3: Create API Gateway
    console.log('\n3. Creating API Gateway...');
    let apiId;
    
    try {
      // Check if API already exists
      const apis = await apiGateway.send(new GetRestApisCommand({}));
      const existingApi = apis.items.find(api => api.name === 'NotesAPI');
      
      if (existingApi) {
        apiId = existingApi.id;
        console.log('   API Gateway already exists:', apiId);
      } else {
        // Create new API
        const api = await apiGateway.send(new CreateRestApiCommand({
          name: 'NotesAPI',
          description: 'Notes Sharing Platform API'
        }));
        apiId = api.id;
        console.log('   API Gateway created:', apiId);
        
        // Create resource
        const parentResource = await apiGateway.send(new CreateResourceCommand({
          restApiId: apiId,
          parentId: api.rootResourceId,
          pathPart: 'generateSummary'
        }));
        
        // Add POST method
        await apiGateway.send(new PutMethodCommand({
          restApiId: apiId,
          resourceId: parentResource.id,
          httpMethod: 'POST',
          authorizationType: 'NONE'
        }));
        
        // Add Lambda integration
        await apiGateway.send(new PutIntegrationCommand({
          restApiId: apiId,
          resourceId: parentResource.id,
          httpMethod: 'POST',
          type: 'AWS_PROXY',
          integrationHttpMethod: 'POST',
          uri: `arn:aws:apigateway:us-east-1:lambda:path/2015-03-31/functions/arn:aws:lambda:us-east-1:025223626212:function:generateSummary/invocations`
        }));
        
        // Deploy API
        const deployment = await apiGateway.send(new CreateDeploymentCommand({
          restApiId: apiId,
          stageName: 'prod'
        }));
        
        console.log('   API Gateway deployed successfully');
      }
      
    } catch (error) {
      console.error('   API Gateway error:', error);
    }
    
    // STEP 4: Update Frontend Config
    console.log('\n4. Updating Frontend Configuration...');
    const apiGatewayUrl = `https://${apiId}.execute-api.us-east-1.amazonaws.com/prod`;
    
    const configContent = `// These values were auto-generated by the backend deployment script

export const AWS_CONFIG = {
  Auth: {
    Cognito: {
      userPoolId: 'us-east-1_v6M5FOrtI',
      userPoolClientId: 'opr2o9kj0q80us99q5c24u4b9'
    }
  },
  API: {
    baseUrl: '${apiGatewayUrl}'
  }
};`;
    
    fs.writeFileSync('../frontend/src/config/aws.config.js', configContent);
    console.log('   Frontend config updated');
    
    // STEP 5: Summary
    console.log('\n=== DEPLOYMENT COMPLETE ===');
    console.log('API Gateway URL:', apiGatewayUrl);
    console.log('Lambda Function: arn:aws:lambda:us-east-1:025223626212:function:generateSummary');
    console.log('IAM Role: lambda-execution-role');
    console.log('\nYou can now test your application with real AWS backend!');
    console.log('Run: npm run dev in the frontend directory');
    
  } catch (error) {
    console.error('Deployment failed:', error);
  }
};

run();
