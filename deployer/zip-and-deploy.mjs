import fs from 'fs';
import archiver from 'archiver';
import { LambdaClient, CreateFunctionCommand } from "@aws-sdk/client-lambda";

const lambda = new LambdaClient({
  region: "us-east-1"
  // Credentials are loaded automatically from environment variables, AWS shared config, or the default AWS credential provider chain.
});

const run = async () => {
  console.log('Creating ZIP file and deploying Lambda...');

  try {
    // Create ZIP file
    const archive = archiver('zip');
    
    archive.append(fs.readFileSync('../backend/generateSummary.mjs', 'utf8'), { name: 'generateSummary.mjs' });
    
    const zipBuffer = await new Promise((resolve, reject) => {
      archive.on('data', (data) => resolve(data));
      archive.on('error', reject);
      archive.finalize();
    });

    // Deploy Lambda
    await lambda.send(new CreateFunctionCommand({
      FunctionName: 'generateSummary',
      Runtime: 'nodejs18.x',
      Role: 'arn:aws:iam::025223626212:role/lambda-execution-role',
      Handler: 'generateSummary.handler',
      Code: { ZipFile: zipBuffer },
      Timeout: 30,
      MemorySize: 512
    }));
    
    console.log('✅ generateSummary deployed successfully!');
    console.log('📝 Function ARN: arn:aws:lambda:us-east-1:025223626212:function:generateSummary');
    console.log('🔗 Next step: Set up API Gateway in AWS Console');
    
  } catch (error) {
    if (error.name === 'ResourceConflictException') {
      console.log('ℹ️ generateSummary already exists');
    } else {
      console.error('❌ Error deploying generateSummary:', error);
    }
  }
};

run();
