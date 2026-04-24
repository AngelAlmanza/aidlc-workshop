# Infrastructure Design Plan — Unit 0: Database Foundation

## Plan Overview
Map the database layer, project scaffolding, and cross-cutting components to concrete infrastructure for local development and production (AWS).

---

## Clarifying Questions

### Q1: AWS RDS Instance Size
What RDS instance class should be used for the production PostgreSQL database?

A) `db.t3.micro` — free tier eligible, 1 vCPU, 1 GB RAM (sufficient for < 100 users)
B) `db.t3.small` — 2 vCPU, 2 GB RAM (small buffer for growth)
C) `db.t4g.micro` — ARM-based, free tier eligible, cost-efficient
D) Defer production sizing — design for local Docker only in Unit 0, finalize RDS in a later unit

[Answer]: A

### Q2: RDS Multi-AZ
Should the production RDS instance use Multi-AZ deployment for high availability?

A) No — single-AZ is sufficient for a small internal tool (< 100 users), lower cost
B) Yes — Multi-AZ for automatic failover, even for small deployments
C) Defer — decide during full infrastructure design in a later unit

[Answer]: A

### Q3: Database Backup Retention
What backup retention period should be configured for production RDS?

A) 7 days — AWS default, sufficient for internal tool
B) 14 days — extra safety margin
C) 30 days — maximum caution

[Answer]: A

### Q4: VPC Strategy
Should the infrastructure design include a full VPC layout for production?

A) Yes — design VPC with public/private subnets, NAT gateway, security groups now
B) Partial — define VPC structure conceptually, defer detailed CIDR and subnet design to a shared infrastructure document
C) Defer — VPC design is cross-cutting and should be done once for all units together

[Answer]: A

### Q5: IaC Approach
What Infrastructure as Code tool should be used?

A) AWS CDK (TypeScript) — consistent with the application stack
B) Terraform — cloud-agnostic, widely adopted
C) CloudFormation — AWS-native, no additional tooling
D) No IaC for now — document architecture only, implement IaC later

[Answer]: A

---

## Execution Plan

### Phase 1: Local Development Infrastructure
- [x] Design Docker Compose configuration (PostgreSQL service, volumes, health checks)
- [x] Design .env file structure and example values
- [x] Design local development startup sequence

### Phase 2: Production Database Infrastructure
- [x] Design RDS PostgreSQL configuration (instance class, storage, encryption, backups)
- [x] Design database security (security groups, subnet groups, TLS enforcement)
- [x] Design connection string management (secrets manager or parameter store)

### Phase 3: Network Infrastructure
- [x] Design VPC layout (if applicable per Q4 answer)
- [x] Design security group rules for database access
- [x] Design network access patterns (which services connect to DB)

### Phase 4: Deployment Architecture
- [x] Design deployment diagram showing all Unit 0 components
- [x] Document infrastructure dependencies for subsequent units
- [x] Document cost estimation for production infrastructure
