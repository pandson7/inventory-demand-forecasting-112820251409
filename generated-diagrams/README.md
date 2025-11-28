# AWS Architecture Diagrams - Inventory Demand Forecasting MVP

This directory contains AWS architecture diagrams generated for the Inventory Demand Forecasting MVP project.

## Generated Diagrams

### 1. Main Architecture Diagram
**File:** `inventory-demand-forecasting-architecture.png`
**Description:** Complete system architecture showing all AWS services and their relationships
- React frontend (local development)
- API Gateway for REST endpoints
- Lambda functions for business logic
- DynamoDB tables for data storage
- Amazon Bedrock with Claude 4 for AI/ML forecasting
- CloudWatch for monitoring

### 2. Data Flow Diagram
**File:** `forecasting-data-flow.png`
**Description:** Detailed data processing pipeline for demand forecasting
- CSV data upload and validation
- Historical sales data storage
- Pattern analysis and forecasting workflow
- AI-powered predictions using Amazon Bedrock
- Results visualization and export

### 3. Deployment Architecture
**File:** `deployment-architecture.png`
**Description:** Infrastructure deployment and development workflow
- AWS CDK for Infrastructure as Code
- Serverless compute with Lambda
- Managed database services with DynamoDB
- Security and monitoring components

## Key Architecture Decisions

1. **Serverless Architecture**: Using Lambda functions for scalable, cost-effective compute
2. **NoSQL Database**: DynamoDB for flexible data storage and auto-scaling
3. **AI/ML Integration**: Amazon Bedrock with Claude 4 for intelligent forecasting
4. **Infrastructure as Code**: AWS CDK for reproducible deployments
5. **Local Development**: React app runs locally for rapid development

## Data Models

### DynamoDB Tables
- **Products**: Product catalog with SKU, name, category, price
- **SalesData**: Historical sales transactions with product ID and date
- **Forecasts**: Generated demand predictions with confidence intervals
- **ForecastMetadata**: Metadata about forecast generation processes

## API Endpoints
- `/products` - Product CRUD operations
- `/sales-data` - Historical sales data management
- `/forecasts` - Demand forecasting operations
- `/reports` - Export and reporting functionality

## Security & Monitoring
- IAM roles with least privilege access
- CloudWatch logs for debugging and monitoring
- API Gateway request validation and rate limiting
- DynamoDB encryption at rest

Generated on: 2025-11-28
