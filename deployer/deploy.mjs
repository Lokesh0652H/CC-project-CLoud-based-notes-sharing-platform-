import fs from 'fs';
import { CloudFormationClient, CreateStackCommand, DescribeStacksCommand } from "@aws-sdk/client-cloudformation";

// Setup credentials from environment variables set before
const client = new CloudFormationClient({
  region: "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

const run = async () => {
  const templateBody = fs.readFileSync('cfn-template.yaml', 'utf8');
  const uniqueId = Math.floor(Math.random() * 10000000);
  const bucketName = `nexuscloud-notes-${uniqueId}`;

  console.log('Initiating deployment of AWS Resources...');

  try {
    await client.send(new CreateStackCommand({
      StackName: "NexusCloudStack",
      TemplateBody: templateBody,
      Parameters: [
        { ParameterKey: "BucketName", ParameterValue: bucketName }
      ],
      Capabilities: ["CAPABILITY_NAMED_IAM", "CAPABILITY_IAM"]
    }));

    console.log('Stack creation started. Waiting for completion (this takes about 60-90 seconds)...');

    let status = 'CREATE_IN_PROGRESS';
    let outputs = [];

    while (status === 'CREATE_IN_PROGRESS') {
      await new Promise(resolve => setTimeout(resolve, 5000));
      const res = await client.send(new DescribeStacksCommand({ StackName: "NexusCloudStack" }));
      status = res.Stacks[0].StackStatus;
      outputs = res.Stacks[0].Outputs || [];
    }

    if (status === 'CREATE_COMPLETE') {
      console.log('\n--- DEPLOYMENT SUCCESSFUL ---');
      console.log('Copy these values into your frontend/src/config/aws.config.js:\n');
      
      outputs.forEach(output => {
        console.log(`${output.OutputKey}: ${output.OutputValue}`);
      });
      console.log('\nNote: APIs and Lambdas were omitted to keep the script foolproof within limits. AWS Console configuration is recommended for the API part.');
    } else {
      console.error('Stack creation failed with status:', status);
    }

  } catch (error) {
    if (error.message.includes('AlreadyExists')) {
      console.log('The stack "NexusCloudStack" already exists. Make sure to delete it from AWS Console if you want to recreate it.');
    } else {
      console.error('Deployment error:', error);
    }
  }
};

run();
