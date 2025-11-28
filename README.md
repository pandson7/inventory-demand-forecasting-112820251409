# Inventory Demand Forecasting System

A comprehensive cloud-native solution for inventory demand forecasting using AWS services, machine learning, and modern web technologies.

## Overview

This system provides intelligent inventory demand forecasting capabilities using AWS SageMaker for machine learning, with a React-based frontend for visualization and management. The solution is designed to help businesses optimize their inventory levels by predicting future demand patterns.

## Architecture

The system consists of:

- **Frontend**: React application with Chart.js for data visualization
- **Backend**: AWS Lambda functions for API endpoints
- **Machine Learning**: AWS SageMaker for demand forecasting models
- **Data Storage**: Amazon S3 for data lake, RDS for transactional data
- **Real-time Processing**: Amazon Kinesis for streaming data
- **Infrastructure**: AWS CDK for Infrastructure as Code

## Features

- Real-time demand forecasting
- Interactive data visualization
- Historical trend analysis
- Automated model training and deployment
- Scalable cloud-native architecture
- Cost-optimized resource allocation

## Project Structure

```
├── cdk-infrastructure/     # AWS CDK infrastructure code
├── frontend/              # React frontend application
├── specs/                 # Technical specifications
├── generated-diagrams/    # Architecture diagrams
├── pricing/              # Cost analysis reports
├── qr-code/              # QR code for project access
└── PROJECT_SUMMARY.md    # Comprehensive project summary
```

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- AWS CLI configured
- AWS CDK CLI installed

### Deployment

1. **Deploy Infrastructure**:
   ```bash
   cd cdk-infrastructure
   npm install
   cdk deploy
   ```

2. **Deploy Frontend**:
   ```bash
   cd frontend
   npm install
   npm run build
   # Deploy to S3 bucket created by CDK
   ```

### Development

1. **Run Frontend Locally**:
   ```bash
   cd frontend
   npm start
   ```

2. **Infrastructure Development**:
   ```bash
   cd cdk-infrastructure
   npm run watch
   ```

## Documentation

- [Technical Specifications](./specs/)
- [Architecture Diagrams](./generated-diagrams/)
- [Cost Analysis](./pricing/)
- [Project Summary](./PROJECT_SUMMARY.md)

## Technology Stack

- **Frontend**: React, Chart.js, Tailwind CSS
- **Backend**: AWS Lambda, API Gateway
- **ML/AI**: AWS SageMaker, Amazon Forecast
- **Data**: Amazon S3, RDS, Kinesis
- **Infrastructure**: AWS CDK, CloudFormation
- **Monitoring**: CloudWatch, X-Ray

## Cost Optimization

The system is designed with cost optimization in mind:
- Serverless architecture reduces idle costs
- Auto-scaling based on demand
- Efficient data storage strategies
- Optimized ML model training schedules

## Security

- IAM roles with least privilege access
- VPC isolation for sensitive components
- Encryption at rest and in transit
- API authentication and authorization

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For questions and support, please refer to the project documentation or create an issue in the repository.
