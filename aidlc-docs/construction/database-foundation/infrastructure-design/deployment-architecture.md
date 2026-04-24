# Deployment Architecture — Unit 0: Database Foundation

## Architecture Diagram

```
+------------------------------------------------------------------+
|                     AWS Account                                   |
|                                                                   |
|  +------------------------------------------------------------+  |
|  |  VPC: 10.0.0.0/16                                          |  |
|  |                                                              |  |
|  |  +------------------------+  +------------------------+     |  |
|  |  | Public Subnet A        |  | Public Subnet B        |     |  |
|  |  | 10.0.1.0/24            |  | 10.0.2.0/24            |     |  |
|  |  |                        |  |                        |     |  |
|  |  | [NAT Gateway]          |  |                        |     |  |
|  |  +----------+-------------+  +------------------------+     |  |
|  |             |                                                |  |
|  |             | (outbound via NAT)                             |  |
|  |             v                                                |  |
|  |  +------------------------+  +------------------------+     |  |
|  |  | Private Subnet A       |  | Private Subnet B       |     |  |
|  |  | 10.0.3.0/24            |  | 10.0.4.0/24            |     |  |
|  |  |                        |  |                        |     |  |
|  |  | [RDS PostgreSQL 16]    |  | (standby reserved)     |     |  |
|  |  | db.t3.micro            |  |                        |     |  |
|  |  | Encrypted (gp3)        |  |                        |     |  |
|  |  | TLS enforced           |  |                        |     |  |
|  |  +------------------------+  +------------------------+     |  |
|  +------------------------------------------------------------+  |
|                                                                   |
|  +--------------------+                                           |
|  | Secrets Manager    |                                           |
|  | - DATABASE_URL     |                                           |
|  | - RDS master creds |                                           |
|  +--------------------+                                           |
|                                                                   |
+------------------------------------------------------------------+
```

### Text Alternative
```
AWS Account
  VPC (10.0.0.0/16)
    Public Subnet A (10.0.1.0/24): NAT Gateway
    Public Subnet B (10.0.2.0/24): reserved for ALB
    Private Subnet A (10.0.3.0/24): RDS PostgreSQL 16 (db.t3.micro, encrypted, TLS)
    Private Subnet B (10.0.4.0/24): reserved for standby
  Secrets Manager: DATABASE_URL, RDS master credentials
```

---

## Local Development Architecture

```
+------------------------------------------+
|  Developer Machine                       |
|                                          |
|  +------------------+  +--------------+  |
|  | Docker Compose   |  | NestJS App   |  |
|  |                  |  |              |  |
|  | [PostgreSQL 16]  |<-| Prisma ORM   |  |
|  | Port: 5432       |  | Port: 3000   |  |
|  | Volume: pgdata   |  |              |  |
|  +------------------+  +--------------+  |
+------------------------------------------+
```

### Text Alternative
```
Developer Machine
  Docker Compose: PostgreSQL 16 (port 5432, named volume pgdata)
  NestJS App: Prisma ORM connects to localhost:5432 (port 3000)
```

---

## CDK Stack Dependency Graph

```
VpcStack
  |
  v
DatabaseStack
  |
  v
(Future: ComputeStack, StorageStack, NotificationStack, FrontendStack)
```

---

## Security Compliance Mapping

| SECURITY Rule | Infrastructure Control |
|---|---|
| SECURITY-01 | RDS storage encryption (AWS managed key), TLS enforced via parameter group |
| SECURITY-06 | CDK IAM roles scoped to specific resources — no wildcard actions or resources |
| SECURITY-07 | Private subnets for RDS, no public access, NAT Gateway for outbound, sg-rds allows only sg-ecs |
| SECURITY-09 | No default credentials — RDS master password in Secrets Manager, deletion protection enabled |
| SECURITY-10 | CDK dependencies pinned in package-lock.json, PostgreSQL image pinned to 16-alpine |
| SECURITY-12 | Database credentials in Secrets Manager, not in source code or env files |
| SECURITY-14 | RDS Performance Insights enabled, CloudWatch logs for future monitoring |

---

## Environment Promotion Strategy

| Environment | Database | Infrastructure |
|---|---|---|
| Local Dev | Docker Compose PostgreSQL 16 | No AWS resources |
| Staging (future) | RDS db.t3.micro, same VPC layout | Separate CDK deployment with staging config |
| Production | RDS db.t3.micro, full VPC | CDK deployment with production config |

- CDK uses context variables (`cdk.json` or `-c` flags) to differentiate environments
- Separate AWS accounts or separate stacks per environment (recommended: separate accounts)
- Database migrations run via CI/CD pipeline (`prisma migrate deploy`)
