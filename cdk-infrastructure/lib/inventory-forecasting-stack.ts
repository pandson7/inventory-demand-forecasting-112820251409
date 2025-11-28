import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export class InventoryForecastingStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const suffix = '112820251409';

    // DynamoDB Tables
    const productsTable = new dynamodb.Table(this, `ProductsTable${suffix}`, {
      tableName: `Products${suffix}`,
      partitionKey: { name: 'productId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const salesDataTable = new dynamodb.Table(this, `SalesDataTable${suffix}`, {
      tableName: `SalesData${suffix}`,
      partitionKey: { name: 'salesId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    salesDataTable.addGlobalSecondaryIndex({
      indexName: 'ProductDateIndex',
      partitionKey: { name: 'productId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'date', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5,
    });

    const forecastsTable = new dynamodb.Table(this, `ForecastsTable${suffix}`, {
      tableName: `Forecasts${suffix}`,
      partitionKey: { name: 'forecastId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    forecastsTable.addGlobalSecondaryIndex({
      indexName: 'ProductForecastIndex',
      partitionKey: { name: 'productId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'forecastDate', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5,
    });

    // IAM Role for Lambda functions
    const lambdaRole = new iam.Role(this, `LambdaRole${suffix}`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        DynamoDBAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                'dynamodb:GetItem',
                'dynamodb:PutItem',
                'dynamodb:UpdateItem',
                'dynamodb:DeleteItem',
                'dynamodb:Query',
                'dynamodb:Scan',
                'dynamodb:BatchWriteItem',
              ],
              resources: [
                productsTable.tableArn,
                salesDataTable.tableArn,
                forecastsTable.tableArn,
                `${salesDataTable.tableArn}/index/*`,
                `${forecastsTable.tableArn}/index/*`,
              ],
            }),
          ],
        }),
        BedrockAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['bedrock:InvokeModel'],
              resources: [
                'arn:aws:bedrock:*:*:inference-profile/global.anthropic.claude-sonnet-4-20250514-v1:0',
                'arn:aws:bedrock:*::foundation-model/anthropic.claude-sonnet-4-20250514-v1:0',
              ],
            }),
          ],
        }),
      },
    });

    // Lambda Functions
    const dataIngestionFunction = new lambda.Function(this, `DataIngestionFunction${suffix}`, {
      functionName: `dataIngestion${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand, BatchWriteCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  try {
    const { salesData } = JSON.parse(event.body);
    const tableName = 'SalesData${suffix}';
    
    if (!salesData || !Array.isArray(salesData)) {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
        },
        body: JSON.stringify({ error: 'Invalid sales data format' }),
      };
    }

    const items = salesData.map(item => ({
      salesId: \`\${item.productId}-\${item.date}-\${Date.now()}\`,
      productId: item.productId,
      date: item.date,
      quantity: Number(item.quantity),
      revenue: Number(item.revenue || item.quantity * (item.price || 0)),
      createdAt: new Date().toISOString(),
    }));

    // Batch write items
    const batchSize = 25;
    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);
      const putRequests = batch.map(item => ({
        PutRequest: { Item: item }
      }));

      await docClient.send(new BatchWriteCommand({
        RequestItems: {
          [tableName]: putRequests
        }
      }));
    }

    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
      },
      body: JSON.stringify({ 
        message: 'Sales data uploaded successfully',
        recordsProcessed: items.length 
      }),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
      },
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};
      `),
      role: lambdaRole,
      timeout: cdk.Duration.seconds(60),
    });

    const productManagementFunction = new lambda.Function(this, `ProductManagementFunction${suffix}`, {
      functionName: `productManagement${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand, GetCommand, ScanCommand, UpdateCommand, DeleteCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  try {
    const method = event.httpMethod;
    const tableName = 'Products${suffix}';
    
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    };

    if (method === 'OPTIONS') {
      return { statusCode: 200, headers, body: '' };
    }

    if (method === 'GET') {
      const { productId } = event.queryStringParameters || {};
      
      if (productId) {
        const result = await docClient.send(new GetCommand({
          TableName: tableName,
          Key: { productId }
        }));
        
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify(result.Item || {}),
        };
      } else {
        const result = await docClient.send(new ScanCommand({
          TableName: tableName
        }));
        
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify(result.Items || []),
        };
      }
    }

    if (method === 'POST') {
      const product = JSON.parse(event.body);
      const productId = \`prod-\${Date.now()}\`;
      
      const item = {
        productId,
        sku: product.sku,
        name: product.name,
        category: product.category,
        price: Number(product.price),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await docClient.send(new PutCommand({
        TableName: tableName,
        Item: item
      }));

      return {
        statusCode: 201,
        headers,
        body: JSON.stringify(item),
      };
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
      },
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};
      `),
      role: lambdaRole,
      timeout: cdk.Duration.seconds(30),
    });

    const forecastingFunction = new lambda.Function(this, `ForecastingFunction${suffix}`, {
      functionName: `forecasting${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, QueryCommand, PutCommand } = require('@aws-sdk/lib-dynamodb');
const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

const dynamoClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(dynamoClient);
const bedrockClient = new BedrockRuntimeClient({});

exports.handler = async (event) => {
  try {
    const { productId } = JSON.parse(event.body);
    
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    };

    if (!productId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Product ID is required' }),
      };
    }

    // Get historical sales data
    const salesResult = await docClient.send(new QueryCommand({
      TableName: 'SalesData${suffix}',
      IndexName: 'ProductDateIndex',
      KeyConditionExpression: 'productId = :productId',
      ExpressionAttributeValues: {
        ':productId': productId
      }
    }));

    const salesData = salesResult.Items || [];
    
    if (salesData.length < 5) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ 
          error: 'Insufficient historical data for forecasting',
          warning: 'At least 5 data points required for reliable forecasting'
        }),
      };
    }

    // Prepare data for Bedrock
    const prompt = \`Analyze the following sales data and generate a 30-day demand forecast:

Sales Data:
\${salesData.map(item => \`Date: \${item.date}, Quantity: \${item.quantity}\`).join('\\n')}

Please provide:
1. Daily demand predictions for the next 30 days
2. Confidence intervals (low, high)
3. Inventory recommendations
4. Key insights about trends

Format the response as JSON with this structure:
{
  "forecasts": [
    {"date": "YYYY-MM-DD", "predictedDemand": number, "confidenceLow": number, "confidenceHigh": number}
  ],
  "recommendations": {
    "reorderPoint": number,
    "safetyStock": number,
    "orderQuantity": number
  },
  "insights": ["insight1", "insight2"]
}\`;

    const modelId = 'global.anthropic.claude-sonnet-4-20250514-v1:0';
    
    const response = await bedrockClient.send(new InvokeModelCommand({
      modelId,
      body: JSON.stringify({
        anthropic_version: "bedrock-2023-05-31",
        max_tokens: 4000,
        messages: [
          {
            role: "user",
            content: prompt
          }
        ]
      }),
      contentType: 'application/json',
      accept: 'application/json'
    }));

    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    const forecastText = responseBody.content[0].text;
    
    // Extract JSON from response
    const jsonMatch = forecastText.match(/\\{[\\s\\S]*\\}/);
    const forecastData = jsonMatch ? JSON.parse(jsonMatch[0]) : { forecasts: [], recommendations: {}, insights: [] };

    // Store forecast results
    const forecastId = \`forecast-\${productId}-\${Date.now()}\`;
    
    for (const forecast of forecastData.forecasts) {
      await docClient.send(new PutCommand({
        TableName: 'Forecasts${suffix}',
        Item: {
          forecastId: \`\${forecastId}-\${forecast.date}\`,
          productId,
          forecastDate: forecast.date,
          predictedDemand: forecast.predictedDemand,
          confidenceInterval: {
            low: forecast.confidenceLow,
            high: forecast.confidenceHigh
          },
          generatedAt: new Date().toISOString()
        }
      }));
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        forecastId,
        productId,
        forecasts: forecastData.forecasts,
        recommendations: forecastData.recommendations,
        insights: forecastData.insights,
        generatedAt: new Date().toISOString()
      }),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
      },
      body: JSON.stringify({ error: 'Internal server error: ' + error.message }),
    };
  }
};
      `),
      role: lambdaRole,
      timeout: cdk.Duration.seconds(60),
    });

    const reportingFunction = new lambda.Function(this, `ReportingFunction${suffix}`, {
      functionName: `reporting${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, QueryCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  try {
    const { productId, startDate, endDate } = event.queryStringParameters || {};
    
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    };

    // Get forecast data
    let forecastData = [];
    if (productId) {
      const result = await docClient.send(new QueryCommand({
        TableName: 'Forecasts${suffix}',
        IndexName: 'ProductForecastIndex',
        KeyConditionExpression: 'productId = :productId',
        ExpressionAttributeValues: {
          ':productId': productId
        }
      }));
      forecastData = result.Items || [];
    } else {
      const result = await docClient.send(new ScanCommand({
        TableName: 'Forecasts${suffix}'
      }));
      forecastData = result.Items || [];
    }

    // Filter by date range if provided
    if (startDate && endDate) {
      forecastData = forecastData.filter(item => 
        item.forecastDate >= startDate && item.forecastDate <= endDate
      );
    }

    // Generate CSV content
    const csvHeader = 'Product ID,Forecast Date,Predicted Demand,Confidence Low,Confidence High,Generated At\\n';
    const csvRows = forecastData.map(item => 
      \`\${item.productId},\${item.forecastDate},\${item.predictedDemand},\${item.confidenceInterval?.low || ''},\${item.confidenceInterval?.high || ''},\${item.generatedAt}\`
    ).join('\\n');
    
    const csvContent = csvHeader + csvRows;

    return {
      statusCode: 200,
      headers: {
        ...headers,
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="forecast-report.csv"'
      },
      body: csvContent,
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
      },
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};
      `),
      role: lambdaRole,
      timeout: cdk.Duration.seconds(30),
    });

    // API Gateway
    const api = new apigateway.RestApi(this, `InventoryForecastingApi${suffix}`, {
      restApiName: `InventoryForecastingApi${suffix}`,
      description: 'API for Inventory Demand Forecasting MVP',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      },
    });

    // API Resources and Methods
    const salesDataResource = api.root.addResource('sales-data');
    salesDataResource.addMethod('POST', new apigateway.LambdaIntegration(dataIngestionFunction));

    const productsResource = api.root.addResource('products');
    productsResource.addMethod('GET', new apigateway.LambdaIntegration(productManagementFunction));
    productsResource.addMethod('POST', new apigateway.LambdaIntegration(productManagementFunction));

    const forecastsResource = api.root.addResource('forecasts');
    forecastsResource.addMethod('POST', new apigateway.LambdaIntegration(forecastingFunction));

    const reportsResource = api.root.addResource('reports');
    reportsResource.addMethod('GET', new apigateway.LambdaIntegration(reportingFunction));

    // Output API Gateway URL
    new cdk.CfnOutput(this, 'ApiGatewayUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });
  }
}
