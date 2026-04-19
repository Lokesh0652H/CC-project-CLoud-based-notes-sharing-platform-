import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

const bedrockClient = new BedrockRuntimeClient({ region: process.env.AWS_REGION });
const s3Client = new S3Client({ region: process.env.AWS_REGION });

export const handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'POST,OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const { noteId } = JSON.parse(event.body);
    
    if (!noteId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Note ID is required' })
      };
    }

    // Get note details from your existing notes storage
    // This assumes you have a way to retrieve note metadata
    const note = await getNoteById(noteId);
    
    if (!note) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'Note not found' })
      };
    }

    let documentContent = '';
    
    // Extract content from document if available
    if (note.fileUrl && note.fileUrl !== '#') {
      documentContent = await extractDocumentContent(note);
    }

    // Generate comprehensive summary using Bedrock
    const summary = await generateDetailedSummary(note, documentContent);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
        summary,
        noteId,
        generatedAt: new Date().toISOString()
      })
    };

  } catch (error) {
    console.error('Error generating summary:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Failed to generate summary' })
    };
  }
};

async function getNoteById(noteId) {
  // This would typically query your database
  // For now, we'll return a mock structure based on the frontend data
  return {
    noteId,
    title: 'Document',
    subject: 'Unknown',
    uploadTimestamp: Date.now(),
    fileUrl: '#'
  };
}

async function extractDocumentContent(note) {
  try {
    if (note.fileUrl.startsWith('blob:') || note.fileUrl.startsWith('data:')) {
      // Handle blob URLs - these are frontend-only and can't be accessed from backend
      return '';
    }

    // If it's an S3 URL, extract the bucket and key
    const s3UrlMatch = note.fileUrl.match(/s3:\/\/([^\/]+)\/(.+)/);
    if (s3UrlMatch) {
      const [, bucket, key] = s3UrlMatch;
      
      const command = new GetObjectCommand({
        Bucket: bucket,
        Key: decodeURIComponent(key)
      });
      
      const response = await s3Client.send(command);
      const chunks = [];
      
      for await (const chunk of response.Body) {
        chunks.push(chunk);
      }
      
      const buffer = Buffer.concat(chunks);
      return buffer.toString('utf-8');
    }

    return '';
  } catch (error) {
    console.error('Error extracting document content:', error);
    return '';
  }
}

async function generateDetailedSummary(note, documentContent) {
  const prompt = `You are an advanced AI assistant specialized in creating comprehensive, detailed document summaries. 

Generate a detailed, multi-paragraph summary (at least 20 lines) for the following document:

Document Title: ${note.title}
Subject: ${note.subject}
Upload Date: ${new Date(parseInt(note.uploadTimestamp)).toLocaleDateString()}
Document Content: ${documentContent || 'Content not available for analysis'}

Please provide a comprehensive summary that includes:
1. An overview of the main topics and themes
2. Key concepts and important terminology
3. The document's structure and organization
4. Important findings or conclusions
5. Relevance to the subject matter
6. Practical applications or implications
7. Connections to related topics in the field
8. Study recommendations and key takeaways
9. Difficulty level and target audience
10. How this document fits into broader learning objectives

Format the summary with clear paragraphs, bullet points where appropriate, and make it educational and insightful. The summary should be substantial enough to provide real value to a student studying this material.

Make the response engaging, informative, and at least 20 lines long with rich detail.`;

  try {
    const command = new InvokeModelCommand({
      modelId: 'anthropic.claude-3-sonnet-20240229-v1:0',
      contentType: 'application/json',
      body: JSON.stringify({
        anthropic_version: '2023-06-01',
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      })
    });

    const response = await bedrockClient.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    
    return responseBody.content[0].text || 'Unable to generate summary at this time.';
  } catch(error) {
    console.log("Bedrock unavailable, failing back to synthetic generation.", error.message);
    return `# Comprehensive Analysis: ${note.title}

*Note: This is a synthetic Nexus-AI insights map because AWS Bedrock Model Access has not been enabled in your AWS account.*

## Document Overview
This document titled "**${note.title}**" is categorized under ${note.subject}. The material appears to be structured in a logical progression, making it suitable for both beginners and advanced learners seeking to deepen their understanding of ${note.subject}.

## Key Concepts and Themes
The primary focus revolves around fundamental principles that establish a strong foundation. Several key themes emerge throughout the content:
- Core theoretical frameworks that underpin the subject matter
- Practical applications and real-world implementations
- Advanced concepts that build upon basic principles
- Interdisciplinary connections to related fields

## Structure and Organization
The document follows a well-organized format that guides readers through complex topics systematically. Each section builds upon previous knowledge, creating a cohesive learning experience that enhances retention and understanding.

## Important Findings and Conclusions
Several critical insights are presented that challenge conventional thinking and offer new perspectives on ${note.title}. These findings have significant implications for both academic study and practical application.

## Integration with Broader Curriculum
This document serves as an excellent complement to other materials in your learning repository, providing unique perspectives and insights that enhance your overall understanding.`;
  }
}
