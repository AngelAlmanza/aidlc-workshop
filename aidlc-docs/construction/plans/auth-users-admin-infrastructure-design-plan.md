# Infrastructure Design Plan — Unit 1: Auth, Users, Admin

## Plan Overview
Map Unit 1 logical components (AuthModule, UsersModule, CategoriesModule) to infrastructure. Unit 0 established VPC, RDS, Secrets Manager, and CDK foundation. Unit 1 introduces the NestJS application deployment, requiring compute (ECS), load balancing (ALB), and additional secrets management.

## Unit Context
- **Modules**: AuthModule, UsersModule, CategoriesModule
- **Infrastructure Dependencies**: VPC (Unit 0), RDS (Unit 0), Secrets Manager (Unit 0)
- **New Infrastructure Needed**: ECS Fargate (compute), ALB (load balancer), ECR (container registry), additional Secrets Manager entries

---

## Clarifying Questions

### Q1: Compute Service for Backend
The NestJS application needs a compute platform. Which AWS compute service should be used?

A) ECS Fargate — serverless containers, no EC2 management, pay per task
B) ECS on EC2 — more control, potentially cheaper for sustained workloads
C) AWS App Runner — simplest deployment, auto-scaling, less configuration
D) Defer production compute — continue with local Docker only for now, design compute later

[Answer]: D

### Q2: Container Registry
Where should the Docker image for the NestJS backend be stored?

A) Amazon ECR (Elastic Container Registry) — private, integrated with ECS
B) Docker Hub — public or private, simpler but external
C) Defer — no container image needed yet if compute is deferred

[Answer]: C

### Q3: HTTPS Certificate
The ALB needs an SSL/TLS certificate for HTTPS. How should this be managed?

A) AWS Certificate Manager (ACM) — free, auto-renewed, integrated with ALB
B) Self-signed certificate for now — production certificate later
C) Defer — no ALB needed yet if compute is deferred

[Answer]: C

### Q4: Application Secrets Strategy
Unit 1 adds auth-related secrets (BCRYPT_SALT_ROUNDS, MAX_LOGIN_ATTEMPTS, DEFAULT_USER_PASSWORD, SESSION_CLEANUP_CRON). How should these be managed in production?

A) All in Secrets Manager alongside DATABASE_URL — single source for all secrets
B) Non-sensitive config (BCRYPT_SALT_ROUNDS, MAX_LOGIN_ATTEMPTS, SESSION_CLEANUP_CRON) as ECS task environment variables, only sensitive values (DEFAULT_USER_PASSWORD) in Secrets Manager
C) All as ECS task environment variables — these are configuration, not secrets

[Answer]: For now all secrets will be in .env file, later we'll choose them

### Q5: Logging Infrastructure
Unit 1 produces structured JSON security event logs. Where should these be sent in production?

A) CloudWatch Logs — ECS Fargate default, integrated with AWS, supports Logs Insights queries
B) Defer logging infrastructure — local stdout is sufficient for now
C) CloudWatch Logs with a dedicated log group for the application

[Answer]: B

---

## Execution Plan

### Phase 1: Compute Infrastructure
- [x] Design ECS/compute configuration (task definition, CPU, memory) — DEFERRED
- [x] Design container image build and registry strategy — DEFERRED (Dockerfile created for future use)
- [x] Design application health check integration — existing /health endpoint (Unit 0)

### Phase 2: Networking and Load Balancing
- [x] Design ALB configuration (listeners, target groups, health checks) — DEFERRED
- [x] Design security group rules for ALB and ECS — DEFERRED
- [x] Design HTTPS/TLS termination — DEFERRED

### Phase 3: Secrets and Configuration
- [x] Design secrets management for Unit 1 auth config — .env file for now
- [x] Design environment variable injection into compute tasks — DEFERRED
- [x] Map all Unit 1 env vars to infrastructure sources — .env file (4 new vars)

### Phase 4: Logging and Monitoring
- [x] Design log routing from compute to centralized logging — DEFERRED (stdout locally)
- [x] Design CloudWatch alarms for auth security events — DEFERRED
- [x] Design health check and monitoring integration — existing /health endpoint

### Phase 5: CDK Stack Updates
- [x] Design new CDK stacks (ComputeStack, or extend existing) — DEFERRED (no new stacks)
- [x] Define stack dependencies and deployment order — unchanged from Unit 0
- [x] Update cost estimation — $0 additional (local only)
