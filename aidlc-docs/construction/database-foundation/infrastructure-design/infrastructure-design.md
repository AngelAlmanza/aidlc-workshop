# Infrastructure Design — Unit 0: Database Foundation

## 1. Local Development Infrastructure

### Docker Compose Configuration

**File**: `backend/docker-compose.yml`

```yaml
services:
  db:
    image: postgres:16-alpine
    container_name: ideation-portal-db
    restart: unless-stopped
    ports:
      - "${POSTGRES_PORT:-5432}:5432"
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  pgdata:
    driver: local
```

### Environment File (.env.example)

```env
# Database (Docker Compose)
POSTGRES_USER=ideation_user
POSTGRES_PASSWORD=ideation_pass
POSTGRES_DB=ideation_portal
POSTGRES_PORT=5432

# Prisma
DATABASE_URL=postgresql://ideation_user:ideation_pass@localhost:5432/ideation_portal

# Application
PORT=3000
NODE_ENV=development

# Session
SESSION_EXPIRY_HOURS=8

# CORS
CORS_ORIGIN=http://localhost:5173

# Rate Limiting
RATE_LIMIT_GENERAL=100
RATE_LIMIT_AUTH=10

# Seed
ADMIN_SEED_EMAIL=admin@carconnect.com.ec
ADMIN_SEED_PASSWORD=ChangeMe123!
```

### Local Development Startup Sequence

```
1. Copy .env.example → .env (adjust values if needed)
2. docker compose up -d          → Start PostgreSQL container
3. npm install                   → Install dependencies
4. npx prisma generate           → Generate Prisma Client
5. npx prisma migrate dev        → Run migrations
6. npm run db:seed               → Seed admin account
7. npm run start:dev             → Start NestJS in watch mode
```

---

## 2. Production Database Infrastructure (AWS RDS)

### RDS PostgreSQL Configuration

| Property | Value | Rationale |
|---|---|---|
| Engine | PostgreSQL 16 | Match local dev version |
| Instance class | db.t3.micro | Free tier, 1 vCPU, 1 GB RAM — sufficient for < 100 users |
| Storage | 20 GB gp3 | General purpose SSD, expandable |
| Storage encryption | Enabled (AWS managed key) | SECURITY-01 compliance |
| Multi-AZ | No | Single-AZ — small internal tool, cost optimization |
| Backup retention | 7 days | AWS default, automated daily snapshots |
| Backup window | 03:00–04:00 UTC | Low-traffic window |
| Maintenance window | Sun 04:00–05:00 UTC | After backup window |
| Auto minor version upgrade | Enabled | Keep patched (SECURITY-09) |
| Deletion protection | Enabled | Prevent accidental deletion |
| Performance Insights | Enabled (free tier) | Query performance monitoring |

### Database Security

| Control | Configuration |
|---|---|
| TLS enforcement | `rds.force_ssl = 1` parameter group — all connections must use TLS (SECURITY-01) |
| Public accessibility | No — RDS in private subnets only |
| Security group | Allow inbound PostgreSQL (5432) from ECS security group only |
| Subnet group | Private subnets across 2 AZs |
| IAM authentication | Disabled — application uses username/password via Secrets Manager |
| Master credentials | Stored in AWS Secrets Manager, rotated every 30 days |

### Connection String Management

- Production `DATABASE_URL` stored in AWS Secrets Manager
- Secret name: `ideation-portal/database-url`
- ECS task definition references secret via `secrets` block (injected as env var)
- No database credentials in source code, environment files, or CDK code (SECURITY-12)

---

## 3. Network Infrastructure (VPC)

### VPC Layout

```
+---------------------------------------------------------------+
|  VPC: 10.0.0.0/16  (ideation-portal-vpc)                     |
|                                                                |
|  +---------------------------+  +---------------------------+  |
|  | Public Subnet A           |  | Public Subnet B           |  |
|  | 10.0.1.0/24  (AZ-a)      |  | 10.0.2.0/24  (AZ-b)      |  |
|  |                           |  |                           |  |
|  | - NAT Gateway             |  | - (reserved for ALB)      |  |
|  | - ALB (future)            |  |                           |  |
|  +---------------------------+  +---------------------------+  |
|                                                                |
|  +---------------------------+  +---------------------------+  |
|  | Private Subnet A          |  | Private Subnet B          |  |
|  | 10.0.3.0/24  (AZ-a)      |  | 10.0.4.0/24  (AZ-b)      |  |
|  |                           |  |                           |  |
|  | - ECS Tasks (future)      |  | - ECS Tasks (future)     |  |
|  | - RDS Primary             |  | - RDS (standby if Multi-  |  |
|  |                           |  |   AZ enabled later)       |  |
|  +---------------------------+  +---------------------------+  |
+---------------------------------------------------------------+
```

### Text Alternative
```
VPC: 10.0.0.0/16
  Public Subnet A (10.0.1.0/24, AZ-a): NAT Gateway, ALB (future)
  Public Subnet B (10.0.2.0/24, AZ-b): ALB target (future)
  Private Subnet A (10.0.3.0/24, AZ-a): ECS Tasks (future), RDS Primary
  Private Subnet B (10.0.4.0/24, AZ-b): ECS Tasks (future), RDS standby
```

### Internet Access Pattern
- Public subnets: Internet Gateway for inbound (ALB) and outbound
- Private subnets: NAT Gateway in Public Subnet A for outbound only (SECURITY-07)
- No direct internet access to private subnets

### Security Groups

| Security Group | Inbound Rules | Outbound Rules |
|---|---|---|
| sg-alb | TCP 443 from 0.0.0.0/0 (HTTPS only) | TCP to sg-ecs on app port |
| sg-ecs | TCP app port from sg-alb only | TCP 5432 to sg-rds; TCP 443 to 0.0.0.0/0 (AWS APIs via NAT) |
| sg-rds | TCP 5432 from sg-ecs only | None (no outbound needed) |

**SECURITY-07 Compliance**:
- No inbound 0.0.0.0/0 except ALB on port 443
- RDS restricted to ECS security group only
- Private subnets route through NAT Gateway, not Internet Gateway

---

## 4. IaC Approach (AWS CDK — TypeScript)

### CDK Project Structure

```
infra/
  bin/
    infra.ts                    # CDK app entry point
  lib/
    vpc-stack.ts                # VPC, subnets, NAT Gateway, IGW
    database-stack.ts           # RDS, security group, subnet group, Secrets Manager
  cdk.json                      # CDK configuration
  tsconfig.json
  package.json
```

### Stack Breakdown

| Stack | Resources | Dependencies |
|---|---|---|
| VpcStack | VPC, 2 public subnets, 2 private subnets, IGW, NAT Gateway, route tables | None |
| DatabaseStack | RDS instance, DB subnet group, sg-rds, Secrets Manager secret, parameter group | VpcStack |

**Future Stacks** (added in later units):
- ComputeStack: ECS cluster, task definitions, ALB, sg-ecs, sg-alb
- StorageStack: S3 bucket for file attachments
- NotificationStack: SES configuration

### CDK Dependencies

| Package | Version | Purpose |
|---|---|---|
| aws-cdk-lib | ^2.x | Core CDK constructs |
| constructs | ^10.x | CDK construct base |
| typescript | ^5.4 | CDK TypeScript support |

---

## 5. Cost Estimation (Monthly)

| Resource | Configuration | Estimated Cost |
|---|---|---|
| RDS db.t3.micro | Single-AZ, 20 GB gp3, 7-day backups | ~$15/month (free tier: $0 for 12 months) |
| NAT Gateway | 1 gateway, minimal data transfer | ~$32/month + data transfer |
| Secrets Manager | 1 secret, minimal API calls | ~$0.40/month |
| VPC | No direct cost | $0 |
| **Total (Unit 0)** | | **~$48/month** (or ~$0.40 with free tier) |

**Note**: ECS, ALB, S3, SES costs added in subsequent units.

---

## 6. Infrastructure Dependencies for Subsequent Units

| Unit | Infrastructure Needed | Provided By |
|---|---|---|
| Unit 1 (Auth) | ECS task, ALB, Secrets Manager for session secret | ComputeStack (future) |
| Unit 2 (Campaigns/Ideas) | S3 bucket for file attachments | StorageStack (future) |
| Unit 3 (Evaluation/Dashboard) | ECS with WebSocket support on ALB | ComputeStack (future) |
| Unit 4 (Frontend UI) | S3 + CloudFront for static hosting | FrontendStack (future) |
| Unit 5 (Frontend Integration) | Same as Unit 4 | FrontendStack (future) |

All future units depend on VpcStack and DatabaseStack from Unit 0.
