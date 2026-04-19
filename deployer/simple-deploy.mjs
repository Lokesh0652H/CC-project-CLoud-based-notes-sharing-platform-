import fs from 'fs';
import { LambdaClient, CreateFunctionCommand } from "@aws-sdk/client-lambda";

const lambda = new LambdaClient({
  region: "us-east-1"
  // Credentials are loaded automatically from environment variables, AWS shared config, or the default AWS credential provider chain.
});

const run = async () => {
  console.log('Deploying generateSummary Lambda function...');

  try {
    const functionCode = fs.readFileSync('../backend/generateSummary.mjs', 'utf8');
    
    await lambda.send(new CreateFunctionCommand({
      FunctionName: 'generateSummary',
      Runtime: 'nodejs18.x',
      Role: 'arn:aws:iam::025223626212:role/lambda-execution-role',
      Handler: 'generateSummary.handler',
      Code: { ZipFile: functionCode },
      Timeout: 30,
      MemorySize: 512,
      Environment: {
        Variables: {
          AWS_REGION: 'us-east-1'
        }
      }
    }));
    
    console.log('✅ generateSummary deployed successfully!');
    console.log('📝 Function ARN: arn:aws:lambda:us-east-1:025223626212:function:generateSummary');
    
  } catch (error) {
    if (error.name === 'ResourceConflictException') {
      console.log('ℹ️ generateSummary already exists');
    } else {
      console.error('❌ Error deploying generateSummary:', error);
    }
  }
};

run();
