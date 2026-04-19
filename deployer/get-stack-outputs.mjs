import { CloudFormationClient, DescribeStacksCommand } from "@aws-sdk/client-cloudformation";

const client = new CloudFormationClient({
  region: "us-east-1",
  // Credentials are loaded automatically from environment variables, AWS shared config, or the default AWS credential provider chain.
});

const run = async () => {
  console.log('Getting existing stack outputs...');
  
  try {
    const res = await client.send(new DescribeStacksCommand({ 
      StackName: "NexusCloudStack" 
    }));
    
    if (res.Stacks && res.Stacks.length > 0) {
      const stack = res.Stacks[0];
      console.log('\n--- EXISTING STACK OUTPUTS ---');
      console.log('Copy these values into your frontend/src/config/aws.config.js:\n');
      
      if (stack.Outputs) {
        stack.Outputs.forEach(output => {
          console.log(`${output.OutputKey}: ${output.OutputValue}`);
        });
      } else {
        console.log('No outputs found - stack might still be creating');
      }
    } else {
      console.log('Stack not found');
    }
  } catch (error) {
    console.error('Error getting stack outputs:', error);
  }
};

run();
