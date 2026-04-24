#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { VpcStack } from '../lib/vpc-stack';
import { DatabaseStack } from '../lib/database-stack';

const app = new cdk.App();

const projectName = app.node.tryGetContext('projectName') ?? 'ideation-portal';

const vpc = new VpcStack(app, `${projectName}-vpc`, {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
  description: 'Ideation Portal — VPC and networking',
});

new DatabaseStack(app, `${projectName}-database`, {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
  description: 'Ideation Portal — RDS PostgreSQL database',
  vpc: vpc.vpc,
});
