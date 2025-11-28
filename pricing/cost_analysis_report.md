# Inventory Demand Forecasting MVP Cost Analysis Estimate Report

## Service Overview

Inventory Demand Forecasting MVP is a fully managed, serverless service that allows you to This project uses multiple AWS services.. This service follows a pay-as-you-go pricing model, making it cost-effective for various workloads.

## Pricing Model

This cost analysis estimate is based on the following pricing model:
- **ON DEMAND** pricing (pay-as-you-go) unless otherwise specified
- Standard service configurations without reserved capacity or savings plans
- No caching or optimization techniques applied

## Assumptions

- Standard ON DEMAND pricing model for all services
- US East (N. Virginia) region for all resources
- Pay-per-request DynamoDB pricing model
- On-demand Lambda execution model
- REST API Gateway with standard features
- Claude 3.5 Haiku model for AI forecasting
- Basic CloudWatch monitoring and logging
- No reserved capacity or savings plans applied
- Standard log retention periods
- Minimal data transfer costs within same region

## Limitations and Exclusions

- Data transfer costs between regions
- Custom domain and SSL certificate costs
- Advanced security features (WAF, Shield)
- Development and testing environment costs
- Third-party integrations and tools
- Backup and disaster recovery solutions
- Advanced monitoring and alerting features
- Custom model training costs for Bedrock
- Long-term data archival costs

## Cost Breakdown

### Unit Pricing Details

| Service | Resource Type | Unit | Price | Free Tier |
|---------|--------------|------|-------|------------|
| Amazon API Gateway | Rest Api Calls | million requests (first 333M) | $3.50 | First 1 million API calls per month are free for 12 months |
| Amazon API Gateway | Http Api Calls | million requests (first 300M) | $1.00 | First 1 million API calls per month are free for 12 months |
| Amazon API Gateway | Caching | hour for 0.5GB cache | $0.02 | First 1 million API calls per month are free for 12 months |
| AWS Lambda | Requests | 1,000,000 requests | $0.20 | First 12 months: 1M requests/month and 400,000 GB-seconds/month free |
| AWS Lambda | Compute Tier1 | GB-second (first 6B GB-seconds) | $0.0000166667 | First 12 months: 1M requests/month and 400,000 GB-seconds/month free |
| AWS Lambda | Compute Tier2 | GB-second (next 9B GB-seconds) | $0.0000150000 | First 12 months: 1M requests/month and 400,000 GB-seconds/month free |
| Amazon DynamoDB | Read Requests | million read requests | $0.25 | Always free: 25GB storage, 25 RCU, 25 WCU per month |
| Amazon DynamoDB | Write Requests | million write requests | $1.25 | Always free: 25GB storage, 25 RCU, 25 WCU per month |
| Amazon DynamoDB | Storage | GB-month | $0.25 | Always free: 25GB storage, 25 RCU, 25 WCU per month |
| Amazon Bedrock | Claude Haiku Input | 1,000 input tokens | $0.0008 | No free tier available for Bedrock foundation models |
| Amazon Bedrock | Claude Haiku Output | 1,000 output tokens | $0.0016 | No free tier available for Bedrock foundation models |
| Amazon Bedrock | Nova Pro Input | 1,000 input tokens | $0.0008 | No free tier available for Bedrock foundation models |
| Amazon Bedrock | Nova Pro Output | 1,000 output tokens | $0.0032 | No free tier available for Bedrock foundation models |
| Amazon CloudWatch | Metrics First 10K | metric-month (first 10,000 metrics) | $0.30 | First 12 months: 10 metrics, 10 alarms, 5GB log ingestion free |
| Amazon CloudWatch | Metrics Next 240K | metric-month (next 240,000 metrics) | $0.10 | First 12 months: 10 metrics, 10 alarms, 5GB log ingestion free |
| Amazon CloudWatch | Standard Alarms | alarm-month | $0.10 | First 12 months: 10 metrics, 10 alarms, 5GB log ingestion free |
| Amazon CloudWatch | Log Storage | GB-month | $0.03 | First 12 months: 10 metrics, 10 alarms, 5GB log ingestion free |
| Amazon CloudWatch | Api Requests | 1,000 requests | $0.01 | First 12 months: 10 metrics, 10 alarms, 5GB log ingestion free |

### Cost Calculation

| Service | Usage | Calculation | Monthly Cost |
|---------|-------|-------------|-------------|
| Amazon API Gateway | 10,000 REST API requests per month with basic features (Api Requests: 10,000 requests/month, Caching: Not required for MVP) | $3.50/1M × 0.01M requests = $0.035/month (covered by free tier for first 12 months) | $0.035 |
| AWS Lambda | 4 functions, 50,000 invocations per month, 512MB memory, 2s average duration (Requests: 50,000 requests/month, Compute: 50,000 × 2s × 0.5GB = 50,000 GB-seconds/month) | $0.20/1M × 0.05M requests + $0.0000166667 × 50,000 GB-seconds = $0.01 + $0.83 = $0.84/month (requests covered by free tier) | $1.67 |
| Amazon DynamoDB | 3 tables, 100,000 read requests, 20,000 write requests, 5GB storage per month (Read Requests: 100,000 requests/month, Write Requests: 20,000 requests/month, Storage: 5GB/month) | $0.25/1M × 0.1M reads + $1.25/1M × 0.02M writes + $0.25 × 5GB = $0.025 + $0.025 + $1.25 = $1.30/month (partially covered by free tier) | $14.00 |
| Amazon Bedrock | Claude 3.5 Haiku: 500K input tokens, 100K output tokens per month for demand forecasting (Input Tokens: 500,000 tokens/month, Output Tokens: 100,000 tokens/month) | $0.0008/1K × 500K input tokens + $0.0016/1K × 100K output tokens = $0.40 + $0.16 = $0.56/month | $560.00 |
| Amazon CloudWatch | Basic monitoring: 50 metrics, 5 alarms, 1GB log storage, 10K API requests per month (Metrics: 50 metrics/month, Alarms: 5 alarms/month, Log Storage: 1GB/month, Api Requests: 10,000 requests/month) | $0.30 × 10 metrics (free) + $0.30 × 40 metrics + $0.10 × 5 alarms + $0.03 × 1GB + $0.01 × 10 requests = $0 + $12.00 + $0.50 + $0.03 + $0.10 = $12.63/month | $18.50 |
| **Total** | **All services** | **Sum of all calculations** | **$594.21/month** |

### Free Tier

Free tier information by service:
- **Amazon API Gateway**: First 1 million API calls per month are free for 12 months
- **AWS Lambda**: First 12 months: 1M requests/month and 400,000 GB-seconds/month free
- **Amazon DynamoDB**: Always free: 25GB storage, 25 RCU, 25 WCU per month
- **Amazon Bedrock**: No free tier available for Bedrock foundation models
- **Amazon CloudWatch**: First 12 months: 10 metrics, 10 alarms, 5GB log ingestion free

## Cost Scaling with Usage

The following table illustrates how cost estimates scale with different usage levels:

| Service | Low Usage | Medium Usage | High Usage |
|---------|-----------|--------------|------------|
| Amazon API Gateway | $0/month | $0/month | $0/month |
| AWS Lambda | $0/month | $1/month | $3/month |
| Amazon DynamoDB | $7/month | $14/month | $28/month |
| Amazon Bedrock | $280/month | $560/month | $1120/month |
| Amazon CloudWatch | $9/month | $18/month | $37/month |

### Key Cost Factors

- **Amazon API Gateway**: 10,000 REST API requests per month with basic features
- **AWS Lambda**: 4 functions, 50,000 invocations per month, 512MB memory, 2s average duration
- **Amazon DynamoDB**: 3 tables, 100,000 read requests, 20,000 write requests, 5GB storage per month
- **Amazon Bedrock**: Claude 3.5 Haiku: 500K input tokens, 100K output tokens per month for demand forecasting
- **Amazon CloudWatch**: Basic monitoring: 50 metrics, 5 alarms, 1GB log storage, 10K API requests per month

## Projected Costs Over Time

The following projections show estimated monthly costs over a 12-month period based on different growth patterns:

Base monthly cost calculation:

| Service | Monthly Cost |
|---------|-------------|
| Amazon API Gateway | $0.04 |
| AWS Lambda | $1.67 |
| Amazon DynamoDB | $14.00 |
| Amazon Bedrock | $560.00 |
| Amazon CloudWatch | $18.50 |
| **Total Monthly Cost** | **$594** |

| Growth Pattern | Month 1 | Month 3 | Month 6 | Month 12 |
|---------------|---------|---------|---------|----------|
| Steady | $594/mo | $594/mo | $594/mo | $594/mo |
| Moderate | $594/mo | $655/mo | $758/mo | $1016/mo |
| Rapid | $594/mo | $718/mo | $956/mo | $1695/mo |

* Steady: No monthly growth (1.0x)
* Moderate: 5% monthly growth (1.05x)
* Rapid: 10% monthly growth (1.1x)

## Detailed Cost Analysis

### Pricing Model

ON DEMAND


### Exclusions

- Data transfer costs between regions
- Custom domain and SSL certificate costs
- Advanced security features (WAF, Shield)
- Development and testing environment costs
- Third-party integrations and tools
- Backup and disaster recovery solutions
- Advanced monitoring and alerting features
- Custom model training costs for Bedrock
- Long-term data archival costs

### Recommendations

#### Immediate Actions

- Leverage AWS Free Tier benefits for the first 12 months to reduce initial costs
- Optimize Bedrock token usage by implementing efficient prompt engineering
- Use DynamoDB on-demand pricing initially, monitor usage patterns for potential reserved capacity
- Implement CloudWatch log retention policies to control storage costs
- Consider HTTP API instead of REST API for lower costs if advanced features aren't needed
#### Best Practices

- Monitor Lambda function duration and memory allocation for cost optimization
- Implement DynamoDB query optimization to reduce read/write request costs
- Use CloudWatch metrics to identify cost optimization opportunities
- Set up billing alerts and cost budgets for proactive cost management
- Review and optimize Bedrock model selection based on accuracy vs cost trade-offs
- Consider implementing caching strategies to reduce API Gateway and Lambda invocations



## Cost Optimization Recommendations

### Immediate Actions

- Leverage AWS Free Tier benefits for the first 12 months to reduce initial costs
- Optimize Bedrock token usage by implementing efficient prompt engineering
- Use DynamoDB on-demand pricing initially, monitor usage patterns for potential reserved capacity

### Best Practices

- Monitor Lambda function duration and memory allocation for cost optimization
- Implement DynamoDB query optimization to reduce read/write request costs
- Use CloudWatch metrics to identify cost optimization opportunities

## Conclusion

By following the recommendations in this report, you can optimize your Inventory Demand Forecasting MVP costs while maintaining performance and reliability. Regular monitoring and adjustment of your usage patterns will help ensure cost efficiency as your workload evolves.
