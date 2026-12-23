# 🛡️ The Shield — Cloud-Native Medical Imaging & AI Processing Platform

`AWS (EKS | S3 | Lambda | WAF)` • `Terraform` • `Kubernetes` • `Docker` • `GitHub Actions` • `Node.js & TypeScript` • `Python 3.11` • `Prometheus & Grafana`

**The Shield** is an end-to-end, production-style cloud-native platform designed for secure ingestion, automated serverless compression, and asynchronous AI analysis of medical imaging records (MRI scans). Built from the ground up with **Infrastructure as Code (Terraform)**, **Amazon EKS**, **Event-Driven Microservices**, and **Least-Privilege Security**.

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    Client[Client / Postman] -->|HTTPS + TLS| WAF[AWS WAF + ALB + ACM]
    WAF --> Nginx[Nginx Reverse Proxy]
    
    Nginx -->|/auth| Auth[Auth Service<br/>Node.js + TS]
    Nginx -->|/medical-records| Listings[Listings Service<br/>Node.js + TS]
    
    Auth -->|Users CRUD| PG[(PostgreSQL + AWS EBS)]
    Listings -->|Verify JWT| Auth
    Listings -->|Save Record| PG
    Listings -->|IRSA Upload| S3[(AWS S3 Bucket<br/>uploads/)]
    S3 -->|S3 Event Trigger| Lambda[AWS Lambda<br/>Python Gzip Compressor]
    Lambda -->|Save .gz| S3Compressed[(AWS S3 Bucket<br/>compressed/)]
    
    Listings -->|Publish Task| RMQ[[RabbitMQ + DLQ]]
    RMQ -->|Consume Task| Worker[Worker Service<br/>Node.js + Simulated Python AI]
    Worker -->|Fetch Scan| S3
    Worker -->|Update Status & Report| PG
    Worker -->|Send Diagnosis| Mail[SMTP / Email Service]
    
    Prom[Prometheus + Alert Rules] -->|Scrape /metrics| Auth
    Prom -->|Scrape /metrics| Listings
    Prom -->|Scrape /metrics| Worker
    Grafana[Grafana Dashboards] -->|Query Metrics| Prom
```

---

## 🚀 Key Engineering & Security Highlights

* **100% Infrastructure as Code (Terraform):** Automated provisioning of VPC (Public & Private Subnets, NAT Gateway), EKS Cluster, Managed Node Groups, S3, Lambda, ECR, Secrets Manager, ACM, and AWS WAF.
* **Least-Privilege IAM & IRSA (IAM Roles for Service Accounts):** Pods authenticate with AWS services via OIDC temporary credentials scoped strictly to the target S3 bucket—eliminating hardcoded AWS access keys across the codebase.
* **Defense-in-Depth Perimeter & Application Security:** External traffic passes through **AWS WAF** and **Application Load Balancer (ALB)** with TLS encryption (`ACM`), routed internally via an **Nginx Reverse Proxy** (forwarding real client IPs via `X-Forwarded-For`), backed by route-specific rate limiting, input sanitization (`DOMPurify` + `Zod`), and ownership-based **IDOR protection** on medical records.
* **Fault-Tolerant Event-Driven Pipeline:** Asynchronous decoupling via **RabbitMQ** configured with a **Dead Letter Exchange (DLX)** and **Dead Letter Queue (DLQ)** to isolate poison messages without data loss, processed asynchronously by a **Worker Service** running a **simulated Python 3.11 AI diagnostic pipeline**.
* **Serverless Automation:** An event-driven **Python AWS Lambda** function (`lambda-mri/handler.py`) automatically triggers upon S3 upload (`uploads/`), compresses scans using Gzip, and archives them (`compressed/`).
* **Automated CI/CD Pipeline:** **GitHub Actions** runs a strict quality gate (Python, YAML, Terraform formatting, and TypeScript checks), builds multi-stage Docker images tagged by **Git Commit SHA** for deterministic rollbacks, pushes them to **Amazon ECR**, and performs rolling updates on **EKS** with liveness/readiness health probes.
* **Full Observability & Alerting:** **Prometheus** (with custom `alert.rules.yml`) scrapes real-time application metrics visualized in **Grafana** (plus **Dozzle** for local container log streaming).

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Cloud & Infrastructure** | AWS (EKS, EC2, VPC, S3, Lambda, ECR, ALB, WAF, ACM, EBS, Secrets Manager), Terraform |
| **Containers & Orchestration** | Kubernetes, Docker (Multi-stage builds), Docker Compose, Helm (AWS Load Balancer Controller), Nginx |
| **Backend & Microservices** | Node.js, TypeScript, Express, Drizzle ORM, `pg`, Zod, DOMPurify, JWT, RabbitMQ (`amqplib`) |
| **AI & Serverless** | Python 3.11 (`worker-service/ai_analyzer.py` & `lambda-mri/handler.py`) |
| **Database & Storage** | PostgreSQL (backed by AWS EBS CSI PersistentVolumeClaim), Amazon S3 |
| **CI/CD & Observability** | GitHub Actions, Prometheus (Alert Rules), Grafana, Dozzle |

---

## 📂 Repository Structure

```text
the-shield/
├── .github/workflows/   # Automated CI/CD pipeline (Quality Gate, ECR build, EKS rollout)
├── auth-service/        # Authentication & JWT verification microservice (Node.js + TS + Drizzle)
├── listings-service/    # Medical records ingestion, S3 upload & RabbitMQ publisher
├── worker-service/      # Async queue consumer, Python AI analyzer & email notification worker
├── lambda-mri/          # Event-driven AWS Lambda Gzip compressor (Python 3.11)
├── k8s/                 # Production Kubernetes manifests (Deployments, Services, Ingress, EBS PVC)
├── k8s-local/           # Local Kubernetes tooling (Dozzle log viewer)
├── nginx/               # Reverse proxy routing & CORS configuration
├── prometheus/          # Prometheus scrape config, alert rules & Grafana datasource provisioning
├── terraform/           # Modular IaC for AWS (VPC, EKS, IRSA, S3, Lambda, WAF, ACM, Secrets)
└── docker-compose.yml   # Local multi-container development environment
```

---

## ⚙️ Deployment & Teardown Guide

### Local Development
```bash
cp .env.example .env
docker-compose up --build
```

### Cloud Provisioning (AWS EKS)
1. **Provision Infrastructure:**
   ```bash
   cd terraform
   terraform init
   terraform apply -auto-approve
   ```
2. **Connect `kubectl` & Install AWS Load Balancer Controller:**
   ```bash
   aws eks update-kubeconfig --region eu-central-1 --name the-shield-eks
   ```
3. **Deploy Workloads:**
   ```bash
   kubectl apply -f k8s/
   ```

### Clean Teardown (Zero Ongoing Cost)
```bash
kubectl delete ingress --all
kubectl delete pvc --all
aws s3 rm s3://dba-the-shield-project-mri-storage-bucket --recursive
cd terraform
terraform destroy -auto-approve
```

---

## 👨‍💻 Author
**Daniel Bar Adon** — Junior DevOps & Cloud Engineer  
* https://github.com/danielbar-adon
