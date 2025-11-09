const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, UpdateCommand, QueryCommand } = require('@aws-sdk/lib-dynamodb');

const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

const TABLE_NAME = process.env.TABLE_NAME;

/**
 * Lambda function triggered by S3 ObjectCreated events
 * Updates file status in DynamoDB when upload completes
 */
exports.handler = async (event) => {
  console.log('S3 Event:', JSON.stringify(event, null, 2));

  try {
    for (const record of event.Records) {
      const bucket = record.s3.bucket.name;
      const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, ' '));
      const size = record.s3.object.size;

      // Extract fileId from S3 key (format: uploads/{fileId}/{fileName})
      const keyParts = key.split('/');
      if (keyParts.length < 3 || keyParts[0] !== 'uploads') {
        console.log('Skipping invalid key format:', key);
        continue;
      }

      const fileId = keyParts[1];

      // Update DynamoDB record
      await docClient.send(new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { fileId },
        UpdateExpression: 'SET #status = :status, actualSize = :size, completedAt = :timestamp',
        ExpressionAttributeNames: {
          '#status': 'status'
        },
        ExpressionAttributeValues: {
          ':status': 'completed',
          ':size': size,
          ':timestamp': new Date().toISOString()
        }
      }));

      console.log(`Updated file ${fileId} status to completed`);
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Files processed successfully' })
    };

  } catch (error) {
    console.error('Error processing files:', error);
    throw error;
  }
};
