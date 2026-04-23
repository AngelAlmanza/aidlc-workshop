# Requirements Verification Questions — Ideation Portal

Please answer the following questions by filling in the letter choice after each `[Answer]:` tag.
If none of the options match, choose the last option (Other) and describe your preference.

---

## Question 1
What is the target platform for the Ideation Portal?

A) Web application only
B) Mobile application only
C) Both web and mobile (responsive web)
D) Both web and native mobile apps
X) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Question 2
What is the expected user base size?

A) Small (under 100 employees)
B) Medium (100–1,000 employees)
C) Large (1,000–10,000 employees)
D) Enterprise (10,000+ employees)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 3
How should users authenticate?

A) Username and password (application-managed)
B) Single Sign-On (SSO) via corporate identity provider (e.g., Okta, Azure AD)
C) Both SSO and username/password
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 4
What roles should the system support?

A) Two roles: Employee (submitter) and Panel Member (evaluator)
B) Three roles: Employee, Panel Member, and Admin
C) Four roles: Employee, Panel Member, Admin, and Executive/Viewer (read-only dashboards)
X) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 5
How should panel members be assigned to evaluate ideas?

A) All panel members evaluate all submitted ideas
B) Panel members are assigned to specific ideas by an admin
C) Panel members self-select ideas to evaluate from a pool
X) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Question 6
What evaluation scoring scale should be used for each dimension (feasibility, impact, innovation)?

A) 1–5 numeric scale
B) 1–10 numeric scale
C) Low / Medium / High categorical scale
D) Weighted percentage (0–100%)
X) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Question 7
Should panel members be able to see other panel members' scores before submitting their own?

A) No — scores are fully independent and hidden until all evaluations are complete
B) No — scores are hidden until the individual panel member submits their own score
C) Yes — scores are visible at all times
X) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 8
What should happen with the top 3 recognized ideas?

A) Display on a recognition wall/page with badges only
B) Display with badges and notify the idea submitters via email
C) Display with badges, email notification, and generate a certificate/award document
X) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Question 9
Should the system support evaluation cycles/campaigns (e.g., quarterly innovation challenges)?

A) No — continuous submission and evaluation (always open)
B) Yes — time-bound campaigns with defined start/end dates
C) Both — continuous submissions plus optional time-bound campaigns
X) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 10
What is the preferred technology stack?

A) React frontend + Node.js/Express backend + PostgreSQL
B) React frontend + Python/FastAPI backend + PostgreSQL
C) Next.js full-stack (React + API routes) + PostgreSQL
D) Angular frontend + Java/Spring Boot backend + PostgreSQL
X) Other (please describe after [Answer]: tag below)

[Answer]: X React Frontend (Using TS) + Node.js/Nest.js backend + PostgreSQL (use docker for db and prisma as orm)

---

## Question 11
What is the deployment target?

A) Cloud — AWS (e.g., ECS, RDS, S3)
B) Cloud — Azure
C) Cloud — GCP
D) On-premises / self-hosted
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 12
Should the idea submission form support file attachments (e.g., diagrams, documents)?

A) No — text fields only
B) Yes — images only
C) Yes — images and documents (PDF, DOCX)
X) Other (please describe after [Answer]: tag below)

[Answer]: X images and documents its should be optional

---

## Question 13
Should there be a commenting or feedback mechanism on ideas (beyond scoring)?

A) No — scoring only
B) Yes — panel members can leave written feedback per idea
C) Yes — both panel members and other employees can comment
X) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Question 14: Security Extensions
Should security extension rules be enforced for this project?

A) Yes — enforce all SECURITY rules as blocking constraints (recommended for production-grade applications)
B) No — skip all SECURITY rules (suitable for PoCs, prototypes, and experimental projects)
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 15: Property-Based Testing Extension
Should property-based testing (PBT) rules be enforced for this project?

A) Yes — enforce all PBT rules as blocking constraints (recommended for projects with business logic, data transformations, serialization, or stateful components)
B) Partial — enforce PBT rules only for pure functions and serialization round-trips (suitable for projects with limited algorithmic complexity)
C) No — skip all PBT rules (suitable for simple CRUD applications, UI-only projects, or thin integration layers with no significant business logic)
X) Other (please describe after [Answer]: tag below)

[Answer]: B

---
