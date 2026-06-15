# Skill-Hub: Complete Kubernetes EKS Deployment Guide

> Region: **ap-south-1 (Mumbai)** | GitHub: **balureddy12** | Application: **Skill-Hub (6 microservices + 3 databases)**

---

# TABLE OF CONTENTS

- [Phase 1: Fully Manual Deployment](#phase-1-fully-manual-deployment)
- [Phase 2: Helm Charts](#phase-2-helm-charts)
- [Phase 3: Helm + ArgoCD (GitOps)](#phase-3-helm--argocd-gitops)
- [Phase 4: Full Automation (Terraform + Jenkins CI/CD + ArgoCD + SonarQube)](#phase-4-full-automation)

---

# Architecture Overview

```
Internet
   |
   v
[ AWS ALB (Ingress) ]
   |
   +--> frontend-service (nginx, :5173)
   |
   +--> api-gateway (:8000)
           |
           +--> auth-service (:8001) ---------> auth-db (postgres, :5432)
           |                        \---------> notification-service
           +--> course-service (:8002) -------> skill-db (postgres, :5432)
           +--> user-service (:8005) ---------> auth-db (postgres, :5432)
           +--> notification-service (:8006) -> notification-db (postgres, :5432)

Monitoring: Prometheus + Grafana (separate namespace)
```

### Services Summary

| Service | Port | Image | Type |
|---------|------|-------|------|
| auth-service | 8001 | Python FastAPI | Deployment |
| course-service | 8002 | Python FastAPI | Deployment |
| user-service | 8005 | Python FastAPI | Deployment |
| notification-service | 8006 | Python FastAPI | Deployment |
| api-gateway | 8000 | Python FastAPI | Deployment |
| frontend-service | 5173 | Nginx (React build) | Deployment |
| auth-db | 5432 | postgres:15-alpine | StatefulSet |
| skill-db | 5432 | postgres:15-alpine | StatefulSet |
| notification-db | 5432 | postgres:15-alpine | StatefulSet |

---

# PHASE 1: FULLY MANUAL DEPLOYMENT

> Goal: Understand every single component by creating everything manually via AWS Console and CLI.

---

## 1.1 Prerequisites

You need an AWS account with admin access. If you do not have one, create a free-tier account at https://aws.amazon.com.

---

## 1.2 Create IAM Roles

IAM roles define what permissions AWS services have. EKS needs two roles: one for the control plane (cluster) and one for the worker nodes.

### 1.2.1 Create EKS Cluster Role

This role allows the EKS service to manage the cluster on your behalf.

1. Go to **AWS Console** -> **IAM** -> **Roles** -> **Create role**
2. Select **Trusted entity type**: `AWS service`
3. Select **Use case**: `EKS` -> `EKS - Cluster`
4. Click **Next**
5. The policy `AmazonEKSClusterPolicy` will be auto-selected. Verify it is checked.
6. Click **Next**
7. Role name: `skillhub-eks-cluster-role`
8. Click **Create role**

**What this role does**: It lets EKS create and manage the Kubernetes control plane (API server, etcd, scheduler, controller-manager) in AWS-managed infrastructure.

### 1.2.2 Create EKS Node Group Role

This role is for the EC2 instances that run your pods (worker nodes).

1. Go to **IAM** -> **Roles** -> **Create role**
2. Select **Trusted entity type**: `AWS service`
3. Select **Use case**: `EC2`
4. Click **Next**
5. Search and select these 3 policies (check all 3):
   - `AmazonEKSWorkerNodePolicy` — lets nodes connect to EKS
   - `AmazonEKS_CNI_Policy` — lets nodes manage pod networking
   - `AmazonEC2ContainerRegistryReadOnly` — lets nodes pull images from ECR
6. Click **Next**
7. Role name: `skillhub-eks-node-role`
8. Click **Create role**

**What this role does**: Worker nodes (EC2 instances) need to join the cluster, handle pod networking (VPC CNI plugin), and pull your Docker images from ECR.

### 1.2.3 Create EC2 Management Server Role

This role is for the EC2 instance you will use to run kubectl and manage the cluster.

1. Go to **IAM** -> **Roles** -> **Create role**
2. Select **Trusted entity type**: `AWS service`
3. Select **Use case**: `EC2`
4. Click **Next**
5. Search and select these policies:
   - `AmazonEKSFullAccess` — allows full EKS management (if this policy is not available, use `AmazonEKS_Full_Access` or create a custom one below)
   - `AmazonEC2ContainerRegistryFullAccess` — allows pushing/pulling images to ECR
   - `AmazonEC2FullAccess` — needed for some EKS operations
   - `IAMReadOnlyAccess` — needed for OIDC operations
6. Click **Next**
7. Role name: `skillhub-ec2-admin-role`
8. Click **Create role**

**If AmazonEKSFullAccess is not available**, create a custom inline policy:

1. After creating the role, click on it
2. Go to **Permissions** tab -> **Add permissions** -> **Create inline policy**
3. Click **JSON** tab and paste:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "eks:*",
        "ecr:*",
        "ec2:Describe*",
        "iam:GetRole",
        "iam:ListRoles",
        "iam:ListOpenIDConnectProviders",
        "iam:GetOpenIDConnectProvider",
        "iam:CreateOpenIDConnectProvider",
        "iam:TagOpenIDConnectProvider",
        "sts:GetCallerIdentity",
        "elasticloadbalancing:*",
        "cloudformation:*",
        "logs:*"
      ],
      "Resource": "*"
    }
  ]
}
```

4. Policy name: `skillhub-eks-admin-policy`
5. Click **Create policy**

---

## 1.3 Create VPC and Networking

EKS needs a VPC with at least 2 subnets in different Availability Zones (AZs).

### Option A: Use the EKS-Ready VPC (Recommended for Learning)

AWS provides a CloudFormation template that creates a VPC with all the correct settings for EKS.

1. Go to **AWS Console** -> **CloudFormation** -> **Create stack**
2. Select **Template is ready** -> **Amazon S3 URL**
3. Paste this URL:
```
https://s3.us-west-2.amazonaws.com/amazon-eks/cloudformation/2020-10-29/amazon-eks-vpc-private-subnets.yaml
```
4. Click **Next**
5. Stack name: `skillhub-eks-vpc`
6. Leave all defaults (it creates 2 public + 2 private subnets)
7. Click **Next** -> **Next** -> **Submit**
8. Wait until status shows `CREATE_COMPLETE` (takes 2-3 minutes)

**What this creates**:
- 1 VPC (CIDR: 192.168.0.0/16)
- 2 Public subnets (with Internet Gateway)
- 2 Private subnets (with NAT Gateway)
- Route tables for each subnet
- Security group for the cluster

9. Go to **Outputs** tab and note down these values:
   - `VpcId` — you need this for the cluster
   - `SubnetIds` — you need this for the cluster
   - `SecurityGroups` — you need this for the cluster

### Option B: Create VPC Manually

If you want to understand every networking component:

1. Go to **VPC Console** -> **Create VPC**
2. Select **VPC and more**
3. Configure:
   - Name: `skillhub-vpc`
   - IPv4 CIDR: `10.0.0.0/16`
   - Number of AZs: `2`
   - Public subnets: `2` (10.0.1.0/24, 10.0.2.0/24)
   - Private subnets: `2` (10.0.3.0/24, 10.0.4.0/24)
   - NAT gateways: `1 per AZ` (or `In 1 AZ` to save cost)
   - VPC endpoints: `None`
4. Click **Create VPC**

**IMPORTANT**: After creating, you must tag the subnets for EKS:

For **public subnets**, add this tag:
- Key: `kubernetes.io/role/elb`
- Value: `1`

For **private subnets**, add this tag:
- Key: `kubernetes.io/role/internal-elb`
- Value: `1`

To add tags: Go to **VPC** -> **Subnets** -> select subnet -> **Tags** tab -> **Manage tags** -> **Add tag**

---

## 1.4 Create EKS Cluster

1. Go to **AWS Console** -> **EKS** -> **Add cluster** -> **Create**
2. Configure:
   - **Name**: `skillhub-cluster`
   - **Kubernetes version**: `1.29` (or latest stable)
   - **Cluster service role**: Select `skillhub-eks-cluster-role` (created in step 1.2.1)
3. Click **Next** (Specify networking)
4. Configure networking:
   - **VPC**: Select the VPC you created (skillhub-vpc or the CloudFormation VPC)
   - **Subnets**: Select all 4 subnets (2 public + 2 private)
   - **Security groups**: Select the security group from the VPC
   - **Cluster endpoint access**: `Public and private`
5. Click **Next** (Configure observability)
   - Leave defaults (you can enable logging later)
6. Click **Next** (Select add-ons)
   - Keep defaults: CoreDNS, kube-proxy, Amazon VPC CNI
7. Click **Next** (Review) -> **Create**
8. **Wait 10-15 minutes** until status shows `Active`

**What happens behind the scenes**: AWS provisions a managed Kubernetes control plane — the API server, etcd database, scheduler, and controller manager. You do not pay for the control plane separately, only for worker nodes.

---

## 1.5 Create Node Group

Node groups are the EC2 instances that actually run your pods.

1. Go to **EKS** -> **skillhub-cluster** -> **Compute** tab -> **Add node group**
2. Configure:
   - **Name**: `skillhub-nodes`
   - **Node IAM role**: Select `skillhub-eks-node-role` (created in step 1.2.2)
3. Click **Next** (Set compute and scaling)
4. Configure:
   - **AMI type**: `Amazon Linux 2` (AL2_x86_64)
   - **Capacity type**: `On-Demand`
   - **Instance types**: `t3.medium` (2 vCPU, 4GB RAM — enough for our app)
   - **Disk size**: `20` GiB
   - **Scaling configuration**:
     - Minimum size: `2`
     - Maximum size: `3`
     - Desired size: `2`
5. Click **Next** (Specify networking)
   - **Subnets**: Select the **private subnets** only (nodes should not be directly exposed to internet)
   - **Configure remote access**: Enable SSH if you want (optional)
6. Click **Next** (Review) -> **Create**
7. **Wait 5-10 minutes** until status shows `Active`

**Why t3.medium?** Your app has 9 services. Each pod needs ~128-256MB RAM. With 2 nodes at 4GB RAM each (~3.5GB usable after system pods), you have ~7GB total — enough for all services plus monitoring.

---

## 1.6 Launch EC2 Management Server

This is your command center — the machine where you run kubectl, docker, and all management commands.

### 1.6.1 Launch the Instance

1. Go to **EC2 Console** -> **Launch instances**
2. Configure:
   - **Name**: `skillhub-mgmt-server`
   - **AMI**: `Ubuntu Server 22.04 LTS` (free-tier eligible)
   - **Instance type**: `t3.micro` (or `t2.micro` for free tier)
   - **Key pair**: Create a new key pair or use existing
     - Name: `skillhub-key`
     - Type: RSA
     - Format: `.pem`
     - **Download and save this file** — you cannot download it again
   - **Network settings**: Click **Edit**
     - VPC: Select your EKS VPC
     - Subnet: Select a **public subnet**
     - Auto-assign public IP: `Enable`
     - Security group: Create new
       - Name: `skillhub-mgmt-sg`
       - Add rule: SSH (port 22) from `My IP`
   - **Configure storage**: `20 GiB gp3`
   - **Advanced details** -> **IAM instance profile**: Select `skillhub-ec2-admin-role`
3. Click **Launch instance**

### 1.6.2 Connect to the Instance

```bash
# On your local machine, set permissions on the key file
chmod 400 skillhub-key.pem

# Connect via SSH (replace <PUBLIC-IP> with your instance's public IP)
ssh -i skillhub-key.pem ubuntu@<PUBLIC-IP>
```

To find the public IP: Go to **EC2** -> **Instances** -> click on your instance -> copy **Public IPv4 address**

---

## 1.7 Install Tools on EC2

Once connected to the EC2 instance, install all required tools.

### 1.7.1 Update System

```bash
sudo apt update && sudo apt upgrade -y
```

### 1.7.2 Install AWS CLI v2

```bash
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
sudo apt install -y unzip
unzip awscliv2.zip
sudo ./aws/install

# Verify
aws --version
# Expected output: aws-cli/2.x.x ...
```

### 1.7.3 Install kubectl

```bash
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

# Verify
kubectl version --client
```

### 1.7.4 Install eksctl

```bash
ARCH=amd64
PLATFORM=$(uname -s)_$ARCH
curl -sLO "https://github.com/eksctl-io/eksctl/releases/latest/download/eksctl_$PLATFORM.tar.gz"
tar -xzf eksctl_$PLATFORM.tar.gz -C /tmp && sudo mv /tmp/eksctl /usr/local/bin

# Verify
eksctl version
```

### 1.7.5 Install Docker

```bash
sudo apt install -y docker.io
sudo usermod -aG docker ubuntu
sudo systemctl enable docker
sudo systemctl start docker

# IMPORTANT: Log out and log back in for group changes to take effect
exit
# SSH back in
ssh -i skillhub-key.pem ubuntu@<PUBLIC-IP>

# Verify
docker --version
docker ps
```

### 1.7.6 Install Helm

```bash
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash

# Verify
helm version
```

### 1.7.7 Install Git

```bash
sudo apt install -y git

# Verify
git --version
```

---

## 1.8 Connect EC2 to EKS Cluster

### 1.8.1 Verify AWS Identity

Since we attached an IAM role to the EC2 instance, we do not need to configure access keys manually.

```bash
# Verify who you are
aws sts get-caller-identity

# Expected output:
# {
#     "UserId": "AROA...:i-0abc123...",
#     "Account": "123456789012",
#     "Arn": "arn:aws:sts::123456789012:assumed-role/skillhub-ec2-admin-role/i-0abc123..."
# }
```

If you see an error, the IAM role is not attached. Go to EC2 Console -> select instance -> Actions -> Security -> Modify IAM role -> Select `skillhub-ec2-admin-role`.

### 1.8.2 Update kubeconfig

This command downloads the cluster credentials and configures kubectl to talk to your EKS cluster.

```bash
aws eks update-kubeconfig --name skillhub-cluster --region ap-south-1

# Expected output:
# Added new context arn:aws:eks:ap-south-1:123456789012:cluster/skillhub-cluster to /home/ubuntu/.kube/config
```

### 1.8.3 Verify Connection

```bash
# List cluster nodes
kubectl get nodes

# Expected output:
# NAME                                          STATUS   ROLES    AGE   VERSION
# ip-10-0-3-xxx.ap-south-1.compute.internal     Ready    <none>   10m   v1.29.x
# ip-10-0-4-xxx.ap-south-1.compute.internal     Ready    <none>   10m   v1.29.x

# List system pods
kubectl get pods -n kube-system

# You should see coredns, kube-proxy, aws-node pods running
```

**If kubectl get nodes returns "error: You must be logged in"**:
This means the IAM role used to create the cluster is different from the one on your EC2 instance. The cluster creator is automatically the admin. To fix this:

1. Go to **EKS Console** -> **skillhub-cluster** -> **Access** tab -> **Manage access**
2. Or from the account that created the cluster, run:

```bash
# Run this from the AWS account/role that CREATED the cluster
kubectl edit configmap aws-auth -n kube-system

# Add your EC2 role under mapRoles:
# - rolearn: arn:aws:iam::<ACCOUNT-ID>:role/skillhub-ec2-admin-role
#   username: admin
#   groups:
#     - system:masters
```

Alternatively, use **EKS Access Entry** (newer and easier method):

1. Go to **EKS Console** -> **skillhub-cluster** -> **Access** tab
2. Click **Create access entry**
3. IAM principal ARN: `arn:aws:iam::<ACCOUNT-ID>:role/skillhub-ec2-admin-role`
4. Type: `Standard`
5. Click **Next**
6. Policy name: `AmazonEKSClusterAdminPolicy`
7. Access scope: `Cluster`
8. Click **Create**

Now retry `kubectl get nodes` on your EC2 instance.

---

## 1.9 OIDC Provider Setup

OIDC (OpenID Connect) allows Kubernetes service accounts to assume IAM roles. This is needed for the AWS Load Balancer Controller and EBS CSI Driver.

```bash
# Get your cluster's OIDC issuer URL
aws eks describe-cluster --name skillhub-cluster --region ap-south-1 \
  --query "cluster.identity.oidc.issuer" --output text

# Expected output: https://oidc.eks.ap-south-1.amazonaws.com/id/EXAMPLED539D4633E53DE1B71EXAMPLE

# Associate the OIDC provider with your AWS account
eksctl utils associate-iam-oidc-provider \
  --cluster skillhub-cluster \
  --region ap-south-1 \
  --approve

# Verify
aws iam list-open-id-connect-providers

# You should see an entry with your cluster's OIDC URL
```

---

## 1.10 Install EBS CSI Driver

Your Postgres databases need persistent storage. The EBS CSI (Container Storage Interface) driver lets Kubernetes create and attach EBS volumes.

### 1.10.1 Create IAM Role for EBS CSI Driver

```bash
# Get your AWS account ID
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
echo "Account ID: $ACCOUNT_ID"

# Get OIDC provider ID
OIDC_ID=$(aws eks describe-cluster --name skillhub-cluster --region ap-south-1 \
  --query "cluster.identity.oidc.issuer" --output text | cut -d'/' -f5)
echo "OIDC ID: $OIDC_ID"

# Create the trust policy
cat > ebs-csi-trust-policy.json << EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::${ACCOUNT_ID}:oidc-provider/oidc.eks.ap-south-1.amazonaws.com/id/${OIDC_ID}"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "oidc.eks.ap-south-1.amazonaws.com/id/${OIDC_ID}:aud": "sts.amazonaws.com",
          "oidc.eks.ap-south-1.amazonaws.com/id/${OIDC_ID}:sub": "system:serviceaccount:kube-system:ebs-csi-controller-sa"
        }
      }
    }
  ]
}
EOF

# Create the IAM role
aws iam create-role \
  --role-name skillhub-ebs-csi-role \
  --assume-role-policy-document file://ebs-csi-trust-policy.json

# Attach the EBS CSI policy
aws iam attach-role-policy \
  --role-name skillhub-ebs-csi-role \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmazonEBSCSIDriverPolicy
```

### 1.10.2 Install the Add-on

```bash
# Install EBS CSI driver as an EKS add-on
aws eks create-addon \
  --cluster-name skillhub-cluster \
  --addon-name aws-ebs-csi-driver \
  --service-account-role-arn arn:aws:iam::${ACCOUNT_ID}:role/skillhub-ebs-csi-role \
  --region ap-south-1

# Wait for it to be ACTIVE (check every 30 seconds)
aws eks describe-addon --cluster-name skillhub-cluster \
  --addon-name aws-ebs-csi-driver --region ap-south-1 \
  --query "addon.status" --output text

# Verify pods are running
kubectl get pods -n kube-system -l app.kubernetes.io/name=aws-ebs-csi-driver
```

### 1.10.3 Create StorageClass

```bash
cat << 'EOF' | kubectl apply -f -
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: ebs-gp3
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: ebs.csi.aws.com
parameters:
  type: gp3
  fsType: ext4
reclaimPolicy: Delete
volumeBindingMode: WaitForFirstConsumer
allowVolumeExpansion: true
EOF

# Verify
kubectl get storageclass
```

---

## 1.11 Install AWS Load Balancer Controller

This controller creates AWS ALBs (Application Load Balancers) when you create Kubernetes Ingress resources.

### 1.11.1 Create IAM Role for LB Controller

```bash
# Download the IAM policy
curl -O https://raw.githubusercontent.com/kubernetes-sigs/aws-load-balancer-controller/v2.7.1/docs/install/iam_policy.json

# Create the policy
aws iam create-policy \
  --policy-name AWSLoadBalancerControllerIAMPolicy \
  --policy-document file://iam_policy.json

# Create trust policy
cat > lb-controller-trust-policy.json << EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::${ACCOUNT_ID}:oidc-provider/oidc.eks.ap-south-1.amazonaws.com/id/${OIDC_ID}"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "oidc.eks.ap-south-1.amazonaws.com/id/${OIDC_ID}:aud": "sts.amazonaws.com",
          "oidc.eks.ap-south-1.amazonaws.com/id/${OIDC_ID}:sub": "system:serviceaccount:kube-system:aws-load-balancer-controller"
        }
      }
    }
  ]
}
EOF

# Create the role
aws iam create-role \
  --role-name skillhub-lb-controller-role \
  --assume-role-policy-document file://lb-controller-trust-policy.json

# Attach the policy
aws iam attach-role-policy \
  --role-name skillhub-lb-controller-role \
  --policy-arn arn:aws:iam::${ACCOUNT_ID}:policy/AWSLoadBalancerControllerIAMPolicy
```

### 1.11.2 Create Service Account

```bash
cat << EOF | kubectl apply -f -
apiVersion: v1
kind: ServiceAccount
metadata:
  name: aws-load-balancer-controller
  namespace: kube-system
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::${ACCOUNT_ID}:role/skillhub-lb-controller-role
EOF
```

### 1.11.3 Install the Controller via Helm

Even in Phase 1, we use Helm for this controller because installing it manually requires 20+ YAML files. This is the standard approach.

```bash
# Add the EKS Helm repo
helm repo add eks https://aws.github.io/eks-charts
helm repo update

# Install the controller
helm install aws-load-balancer-controller eks/aws-load-balancer-controller \
  -n kube-system \
  --set clusterName=skillhub-cluster \
  --set serviceAccount.create=false \
  --set serviceAccount.name=aws-load-balancer-controller \
  --set region=ap-south-1 \
  --set vpcId=<YOUR-VPC-ID>

# Replace <YOUR-VPC-ID> with your actual VPC ID. To find it:
# aws ec2 describe-vpcs --filters "Name=tag:Name,Values=*skillhub*" --query "Vpcs[0].VpcId" --output text

# Verify
kubectl get deployment -n kube-system aws-load-balancer-controller
kubectl get pods -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller
```

---

## 1.12 Create ECR Repositories and Push Images

### 1.12.1 Create ECR Repositories

```bash
# Create 6 repositories (one for each service)
for repo in auth-service course-service user-service notification-service api-gateway frontend-service; do
  aws ecr create-repository \
    --repository-name skillhub/${repo} \
    --region ap-south-1 \
    --image-scanning-configuration scanOnPush=true
  echo "Created: skillhub/${repo}"
done

# Verify
aws ecr describe-repositories --query "repositories[*].repositoryName" --output table
```

### 1.12.2 Clone Your Code on EC2

```bash
cd ~
git clone https://github.com/balureddy12/skill-hub.git
cd skill-hub/microservices
```

### 1.12.3 Login to ECR

```bash
# Get your account ID
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
REGION=ap-south-1

# Login to ECR
aws ecr get-login-password --region ${REGION} | docker login --username AWS --password-stdin ${ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com
```

### 1.12.4 Build and Push All Images

```bash
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
REGION=ap-south-1
ECR_BASE=${ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com
TAG=v1.0.0

# Build and push auth-service
docker build -t skillhub/auth-service:${TAG} -f auth_service/Dockerfile .
docker tag skillhub/auth-service:${TAG} ${ECR_BASE}/skillhub/auth-service:${TAG}
docker push ${ECR_BASE}/skillhub/auth-service:${TAG}
echo "Pushed auth-service"

# Build and push course-service
docker build -t skillhub/course-service:${TAG} -f course_service/Dockerfile .
docker tag skillhub/course-service:${TAG} ${ECR_BASE}/skillhub/course-service:${TAG}
docker push ${ECR_BASE}/skillhub/course-service:${TAG}
echo "Pushed course-service"

# Build and push user-service
docker build -t skillhub/user-service:${TAG} -f user_service/Dockerfile .
docker tag skillhub/user-service:${TAG} ${ECR_BASE}/skillhub/user-service:${TAG}
docker push ${ECR_BASE}/skillhub/user-service:${TAG}
echo "Pushed user-service"

# Build and push notification-service
docker build -t skillhub/notification-service:${TAG} -f notification_service/Dockerfile .
docker tag skillhub/notification-service:${TAG} ${ECR_BASE}/skillhub/notification-service:${TAG}
docker push ${ECR_BASE}/skillhub/notification-service:${TAG}
echo "Pushed notification-service"

# Build and push api-gateway
docker build -t skillhub/api-gateway:${TAG} -f api_gateway/Dockerfile .
docker tag skillhub/api-gateway:${TAG} ${ECR_BASE}/skillhub/api-gateway:${TAG}
docker push ${ECR_BASE}/skillhub/api-gateway:${TAG}
echo "Pushed api-gateway"

# Build and push frontend-service
docker build -t skillhub/frontend-service:${TAG} -f frontend_service/Dockerfile frontend_service/
docker tag skillhub/frontend-service:${TAG} ${ECR_BASE}/skillhub/frontend-service:${TAG}
docker push ${ECR_BASE}/skillhub/frontend-service:${TAG}
echo "Pushed frontend-service"

echo "All images pushed successfully!"
```

---

## 1.13 Create Kubernetes Manifests

Create a directory for all your Kubernetes YAML files:

```bash
mkdir -p ~/k8s-manifests
cd ~/k8s-manifests
```

### 1.13.1 Namespace

```bash
cat << 'EOF' > 01-namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: skill-hub
  labels:
    app.kubernetes.io/part-of: skill-hub
EOF
```

### 1.13.2 Secrets

Secrets store sensitive data like database passwords, JWT secrets, and SMTP credentials.

```bash
cat << 'EOF' > 02-secrets.yaml
apiVersion: v1
kind: Secret
metadata:
  name: db-secrets
  namespace: skill-hub
type: Opaque
stringData:
  auth-db-user: "authuser"
  auth-db-password: "authpass"
  auth-db-name: "auth_db"
  skill-db-user: "skilluser"
  skill-db-password: "skillpass"
  skill-db-name: "skill_db"
  notification-db-user: "notifyuser"
  notification-db-password: "notifypass"
  notification-db-name: "notification_db"
---
apiVersion: v1
kind: Secret
metadata:
  name: app-secrets
  namespace: skill-hub
type: Opaque
stringData:
  jwt-secret: "your-secret-key-change-in-production"
  smtp-user: ""
  smtp-password: ""
EOF
```

### 1.13.3 ConfigMaps

ConfigMaps store non-sensitive configuration.

```bash
cat << 'EOF' > 03-configmaps.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
  namespace: skill-hub
data:
  AUTH_SERVICE_URL: "http://auth-service:8001"
  COURSE_SERVICE_URL: "http://course-service:8002"
  USER_SERVICE_URL: "http://user-service:8005"
  NOTIFICATION_SERVICE_URL: "http://notification-service:8006"
  JWT_ALGORITHM: "HS256"
  ACCESS_TOKEN_EXPIRE_MINUTES: "1440"
  SMTP_SERVER: "smtp.gmail.com"
  SMTP_PORT: "587"
  FROM_EMAIL: "noreply@skillhub.com"
EOF
```

### 1.13.4 Database StatefulSets and Services

StatefulSets are used for databases because they provide stable network identity and persistent storage.

```bash
cat << 'EOF' > 04-databases.yaml
# ==================== AUTH DATABASE ====================
apiVersion: v1
kind: Service
metadata:
  name: auth-db
  namespace: skill-hub
  labels:
    app: auth-db
spec:
  ports:
    - port: 5432
      targetPort: 5432
  clusterIP: None
  selector:
    app: auth-db
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: auth-db
  namespace: skill-hub
spec:
  serviceName: auth-db
  replicas: 1
  selector:
    matchLabels:
      app: auth-db
  template:
    metadata:
      labels:
        app: auth-db
    spec:
      containers:
        - name: postgres
          image: postgres:15-alpine
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_USER
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: auth-db-user
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: auth-db-password
            - name: POSTGRES_DB
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: auth-db-name
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          volumeMounts:
            - name: auth-db-storage
              mountPath: /var/lib/postgresql/data
          resources:
            requests:
              cpu: "100m"
              memory: "128Mi"
            limits:
              cpu: "300m"
              memory: "256Mi"
          readinessProbe:
            exec:
              command: ["pg_isready", "-U", "authuser"]
            initialDelaySeconds: 5
            periodSeconds: 10
          livenessProbe:
            exec:
              command: ["pg_isready", "-U", "authuser"]
            initialDelaySeconds: 30
            periodSeconds: 30
  volumeClaimTemplates:
    - metadata:
        name: auth-db-storage
      spec:
        accessModes: ["ReadWriteOnce"]
        storageClassName: ebs-gp3
        resources:
          requests:
            storage: 10Gi
---
# ==================== SKILL DATABASE ====================
apiVersion: v1
kind: Service
metadata:
  name: skill-db
  namespace: skill-hub
  labels:
    app: skill-db
spec:
  ports:
    - port: 5432
      targetPort: 5432
  clusterIP: None
  selector:
    app: skill-db
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: skill-db
  namespace: skill-hub
spec:
  serviceName: skill-db
  replicas: 1
  selector:
    matchLabels:
      app: skill-db
  template:
    metadata:
      labels:
        app: skill-db
    spec:
      containers:
        - name: postgres
          image: postgres:15-alpine
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_USER
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: skill-db-user
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: skill-db-password
            - name: POSTGRES_DB
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: skill-db-name
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          volumeMounts:
            - name: skill-db-storage
              mountPath: /var/lib/postgresql/data
          resources:
            requests:
              cpu: "100m"
              memory: "128Mi"
            limits:
              cpu: "300m"
              memory: "256Mi"
          readinessProbe:
            exec:
              command: ["pg_isready", "-U", "skilluser"]
            initialDelaySeconds: 5
            periodSeconds: 10
          livenessProbe:
            exec:
              command: ["pg_isready", "-U", "skilluser"]
            initialDelaySeconds: 30
            periodSeconds: 30
  volumeClaimTemplates:
    - metadata:
        name: skill-db-storage
      spec:
        accessModes: ["ReadWriteOnce"]
        storageClassName: ebs-gp3
        resources:
          requests:
            storage: 10Gi
---
# ==================== NOTIFICATION DATABASE ====================
apiVersion: v1
kind: Service
metadata:
  name: notification-db
  namespace: skill-hub
  labels:
    app: notification-db
spec:
  ports:
    - port: 5432
      targetPort: 5432
  clusterIP: None
  selector:
    app: notification-db
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: notification-db
  namespace: skill-hub
spec:
  serviceName: notification-db
  replicas: 1
  selector:
    matchLabels:
      app: notification-db
  template:
    metadata:
      labels:
        app: notification-db
    spec:
      containers:
        - name: postgres
          image: postgres:15-alpine
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_USER
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: notification-db-user
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: notification-db-password
            - name: POSTGRES_DB
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: notification-db-name
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          volumeMounts:
            - name: notification-db-storage
              mountPath: /var/lib/postgresql/data
          resources:
            requests:
              cpu: "100m"
              memory: "128Mi"
            limits:
              cpu: "300m"
              memory: "256Mi"
          readinessProbe:
            exec:
              command: ["pg_isready", "-U", "notifyuser"]
            initialDelaySeconds: 5
            periodSeconds: 10
          livenessProbe:
            exec:
              command: ["pg_isready", "-U", "notifyuser"]
            initialDelaySeconds: 30
            periodSeconds: 30
  volumeClaimTemplates:
    - metadata:
        name: notification-db-storage
      spec:
        accessModes: ["ReadWriteOnce"]
        storageClassName: ebs-gp3
        resources:
          requests:
            storage: 10Gi
EOF
```

### 1.13.5 Application Deployments and Services

```bash
cat << 'EOF' > 05-deployments.yaml
# ==================== NOTIFICATION SERVICE ====================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: notification-service
  namespace: skill-hub
  labels:
    app: notification-service
spec:
  replicas: 1
  selector:
    matchLabels:
      app: notification-service
  template:
    metadata:
      labels:
        app: notification-service
    spec:
      containers:
        - name: notification-service
          image: <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com/skillhub/notification-service:v1.0.0
          ports:
            - containerPort: 8006
          env:
            - name: DATABASE_URL
              value: "postgresql://$(NOTIFICATION_DB_USER):$(NOTIFICATION_DB_PASSWORD)@notification-db:5432/$(NOTIFICATION_DB_NAME)"
            - name: NOTIFICATION_DB_USER
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: notification-db-user
            - name: NOTIFICATION_DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: notification-db-password
            - name: NOTIFICATION_DB_NAME
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: notification-db-name
            - name: SMTP_SERVER
              valueFrom:
                configMapKeyRef:
                  name: app-config
                  key: SMTP_SERVER
            - name: SMTP_PORT
              valueFrom:
                configMapKeyRef:
                  name: app-config
                  key: SMTP_PORT
            - name: SMTP_USER
              valueFrom:
                secretKeyRef:
                  name: app-secrets
                  key: smtp-user
            - name: SMTP_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: app-secrets
                  key: smtp-password
            - name: FROM_EMAIL
              valueFrom:
                configMapKeyRef:
                  name: app-config
                  key: FROM_EMAIL
          resources:
            requests:
              cpu: "100m"
              memory: "64Mi"
            limits:
              cpu: "400m"
              memory: "128Mi"
          readinessProbe:
            httpGet:
              path: /health
              port: 8006
            initialDelaySeconds: 10
            periodSeconds: 15
          livenessProbe:
            httpGet:
              path: /health
              port: 8006
            initialDelaySeconds: 30
            periodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: notification-service
  namespace: skill-hub
spec:
  selector:
    app: notification-service
  ports:
    - port: 8006
      targetPort: 8006
  type: ClusterIP
---
# ==================== AUTH SERVICE ====================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-service
  namespace: skill-hub
  labels:
    app: auth-service
spec:
  replicas: 1
  selector:
    matchLabels:
      app: auth-service
  template:
    metadata:
      labels:
        app: auth-service
    spec:
      initContainers:
        - name: wait-for-db
          image: postgres:15-alpine
          command: ['sh', '-c', 'until pg_isready -h auth-db -U authuser; do echo "Waiting for auth-db..."; sleep 2; done']
      containers:
        - name: auth-service
          image: <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com/skillhub/auth-service:v1.0.0
          ports:
            - containerPort: 8001
          env:
            - name: AUTH_DB_USER
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: auth-db-user
            - name: AUTH_DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: auth-db-password
            - name: AUTH_DB_NAME
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: auth-db-name
            - name: DATABASE_URL
              value: "postgresql://$(AUTH_DB_USER):$(AUTH_DB_PASSWORD)@auth-db:5432/$(AUTH_DB_NAME)"
            - name: JWT_SECRET
              valueFrom:
                secretKeyRef:
                  name: app-secrets
                  key: jwt-secret
            - name: JWT_ALGORITHM
              valueFrom:
                configMapKeyRef:
                  name: app-config
                  key: JWT_ALGORITHM
            - name: ACCESS_TOKEN_EXPIRE_MINUTES
              valueFrom:
                configMapKeyRef:
                  name: app-config
                  key: ACCESS_TOKEN_EXPIRE_MINUTES
            - name: NOTIFICATION_SERVICE_URL
              valueFrom:
                configMapKeyRef:
                  name: app-config
                  key: NOTIFICATION_SERVICE_URL
          resources:
            requests:
              cpu: "100m"
              memory: "64Mi"
            limits:
              cpu: "400m"
              memory: "128Mi"
          readinessProbe:
            httpGet:
              path: /health
              port: 8001
            initialDelaySeconds: 10
            periodSeconds: 15
          livenessProbe:
            httpGet:
              path: /health
              port: 8001
            initialDelaySeconds: 30
            periodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: auth-service
  namespace: skill-hub
spec:
  selector:
    app: auth-service
  ports:
    - port: 8001
      targetPort: 8001
  type: ClusterIP
---
# ==================== COURSE SERVICE ====================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: course-service
  namespace: skill-hub
  labels:
    app: course-service
spec:
  replicas: 1
  selector:
    matchLabels:
      app: course-service
  template:
    metadata:
      labels:
        app: course-service
    spec:
      initContainers:
        - name: wait-for-db
          image: postgres:15-alpine
          command: ['sh', '-c', 'until pg_isready -h skill-db -U skilluser; do echo "Waiting for skill-db..."; sleep 2; done']
      containers:
        - name: course-service
          image: <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com/skillhub/course-service:v1.0.0
          ports:
            - containerPort: 8002
          env:
            - name: SKILL_DB_USER
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: skill-db-user
            - name: SKILL_DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: skill-db-password
            - name: SKILL_DB_NAME
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: skill-db-name
            - name: DATABASE_URL
              value: "postgresql://$(SKILL_DB_USER):$(SKILL_DB_PASSWORD)@skill-db:5432/$(SKILL_DB_NAME)"
          resources:
            requests:
              cpu: "100m"
              memory: "64Mi"
            limits:
              cpu: "400m"
              memory: "128Mi"
          readinessProbe:
            httpGet:
              path: /health
              port: 8002
            initialDelaySeconds: 10
            periodSeconds: 15
          livenessProbe:
            httpGet:
              path: /health
              port: 8002
            initialDelaySeconds: 30
            periodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: course-service
  namespace: skill-hub
spec:
  selector:
    app: course-service
  ports:
    - port: 8002
      targetPort: 8002
  type: ClusterIP
---
# ==================== USER SERVICE ====================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: user-service
  namespace: skill-hub
  labels:
    app: user-service
spec:
  replicas: 1
  selector:
    matchLabels:
      app: user-service
  template:
    metadata:
      labels:
        app: user-service
    spec:
      initContainers:
        - name: wait-for-db
          image: postgres:15-alpine
          command: ['sh', '-c', 'until pg_isready -h auth-db -U authuser; do echo "Waiting for auth-db..."; sleep 2; done']
      containers:
        - name: user-service
          image: <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com/skillhub/user-service:v1.0.0
          ports:
            - containerPort: 8005
          env:
            - name: AUTH_DB_USER
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: auth-db-user
            - name: AUTH_DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: auth-db-password
            - name: AUTH_DB_NAME
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: auth-db-name
            - name: DATABASE_URL
              value: "postgresql://$(AUTH_DB_USER):$(AUTH_DB_PASSWORD)@auth-db:5432/$(AUTH_DB_NAME)"
          resources:
            requests:
              cpu: "100m"
              memory: "64Mi"
            limits:
              cpu: "400m"
              memory: "128Mi"
          readinessProbe:
            httpGet:
              path: /health
              port: 8005
            initialDelaySeconds: 10
            periodSeconds: 15
          livenessProbe:
            httpGet:
              path: /health
              port: 8005
            initialDelaySeconds: 30
            periodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: user-service
  namespace: skill-hub
spec:
  selector:
    app: user-service
  ports:
    - port: 8005
      targetPort: 8005
  type: ClusterIP
---
# ==================== API GATEWAY ====================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
  namespace: skill-hub
  labels:
    app: api-gateway
spec:
  replicas: 1
  selector:
    matchLabels:
      app: api-gateway
  template:
    metadata:
      labels:
        app: api-gateway
    spec:
      containers:
        - name: api-gateway
          image: <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com/skillhub/api-gateway:v1.0.0
          ports:
            - containerPort: 8000
          env:
            - name: AUTH_SERVICE_URL
              valueFrom:
                configMapKeyRef:
                  name: app-config
                  key: AUTH_SERVICE_URL
            - name: COURSE_SERVICE_URL
              valueFrom:
                configMapKeyRef:
                  name: app-config
                  key: COURSE_SERVICE_URL
            - name: USER_SERVICE_URL
              valueFrom:
                configMapKeyRef:
                  name: app-config
                  key: USER_SERVICE_URL
            - name: NOTIFICATION_SERVICE_URL
              valueFrom:
                configMapKeyRef:
                  name: app-config
                  key: NOTIFICATION_SERVICE_URL
          resources:
            requests:
              cpu: "100m"
              memory: "64Mi"
            limits:
              cpu: "500m"
              memory: "256Mi"
          readinessProbe:
            httpGet:
              path: /health
              port: 8000
            initialDelaySeconds: 15
            periodSeconds: 15
          livenessProbe:
            httpGet:
              path: /health
              port: 8000
            initialDelaySeconds: 30
            periodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: api-gateway
  namespace: skill-hub
spec:
  selector:
    app: api-gateway
  ports:
    - port: 8000
      targetPort: 8000
  type: ClusterIP
---
# ==================== FRONTEND SERVICE ====================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend-service
  namespace: skill-hub
  labels:
    app: frontend-service
spec:
  replicas: 1
  selector:
    matchLabels:
      app: frontend-service
  template:
    metadata:
      labels:
        app: frontend-service
    spec:
      containers:
        - name: frontend
          image: <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com/skillhub/frontend-service:v1.0.0
          ports:
            - containerPort: 5173
          resources:
            requests:
              cpu: "50m"
              memory: "64Mi"
            limits:
              cpu: "200m"
              memory: "128Mi"
          readinessProbe:
            httpGet:
              path: /
              port: 5173
            initialDelaySeconds: 5
            periodSeconds: 10
          livenessProbe:
            httpGet:
              path: /
              port: 5173
            initialDelaySeconds: 10
            periodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: frontend-service
  namespace: skill-hub
spec:
  selector:
    app: frontend-service
  ports:
    - port: 5173
      targetPort: 5173
  type: ClusterIP
EOF
```

**IMPORTANT**: Replace `<ACCOUNT_ID>` with your actual AWS account ID in the file:

```bash
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
sed -i "s/<ACCOUNT_ID>/${ACCOUNT_ID}/g" 05-deployments.yaml
```

### 1.13.6 Ingress (ALB)

```bash
cat << 'EOF' > 06-ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: skillhub-ingress
  namespace: skill-hub
  annotations:
    kubernetes.io/ingress.class: alb
    alb.ingress.kubernetes.io/scheme: internet-facing
    alb.ingress.kubernetes.io/target-type: ip
    alb.ingress.kubernetes.io/listen-ports: '[{"HTTP": 80}]'
    alb.ingress.kubernetes.io/healthcheck-path: /health
    alb.ingress.kubernetes.io/group.name: skillhub
spec:
  rules:
    - http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api-gateway
                port:
                  number: 8000
          - path: /auth
            pathType: Prefix
            backend:
              service:
                name: api-gateway
                port:
                  number: 8000
          - path: /health
            pathType: Prefix
            backend:
              service:
                name: api-gateway
                port:
                  number: 8000
          - path: /
            pathType: Prefix
            backend:
              service:
                name: frontend-service
                port:
                  number: 5173
EOF
```

---

## 1.14 Deploy the Application

Deploy everything in order. Databases first, then services, then ingress.

```bash
cd ~/k8s-manifests

# Step 1: Create namespace
kubectl apply -f 01-namespace.yaml
echo "Namespace created"

# Step 2: Create secrets and configmaps
kubectl apply -f 02-secrets.yaml
kubectl apply -f 03-configmaps.yaml
echo "Secrets and ConfigMaps created"

# Step 3: Deploy databases (wait for them to be ready)
kubectl apply -f 04-databases.yaml
echo "Waiting for databases to be ready..."
kubectl wait --for=condition=ready pod -l app=auth-db -n skill-hub --timeout=120s
kubectl wait --for=condition=ready pod -l app=skill-db -n skill-hub --timeout=120s
kubectl wait --for=condition=ready pod -l app=notification-db -n skill-hub --timeout=120s
echo "All databases are ready"

# Step 4: Deploy application services
kubectl apply -f 05-deployments.yaml
echo "Waiting for services to be ready..."
kubectl wait --for=condition=ready pod -l app=notification-service -n skill-hub --timeout=120s
kubectl wait --for=condition=ready pod -l app=auth-service -n skill-hub --timeout=120s
kubectl wait --for=condition=ready pod -l app=course-service -n skill-hub --timeout=120s
kubectl wait --for=condition=ready pod -l app=user-service -n skill-hub --timeout=120s
kubectl wait --for=condition=ready pod -l app=api-gateway -n skill-hub --timeout=120s
kubectl wait --for=condition=ready pod -l app=frontend-service -n skill-hub --timeout=120s
echo "All services are ready"

# Step 5: Create Ingress
kubectl apply -f 06-ingress.yaml
echo "Ingress created"
```

---

## 1.15 Verify the Deployment

```bash
# Check all pods
kubectl get pods -n skill-hub -o wide

# Expected: All pods should show STATUS=Running, READY=1/1

# Check all services
kubectl get svc -n skill-hub

# Check PVCs (persistent volumes for databases)
kubectl get pvc -n skill-hub

# Check the Ingress (get the ALB URL)
kubectl get ingress -n skill-hub

# The ADDRESS column will show the ALB DNS name like:
# k8s-skillhub-xxxxx-yyyyyy.ap-south-1.elb.amazonaws.com
# It takes 2-3 minutes for the ALB to become active

# Test the API gateway health
ALB_URL=$(kubectl get ingress skillhub-ingress -n skill-hub -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
echo "ALB URL: http://${ALB_URL}"
curl http://${ALB_URL}/health

# Open in browser: http://<ALB_URL>
# You should see the Skill Hub Connect frontend
```

### Troubleshooting Commands

```bash
# If a pod is not starting, check its logs
kubectl logs <pod-name> -n skill-hub

# If a pod is stuck in Pending, check events
kubectl describe pod <pod-name> -n skill-hub

# Check all events in the namespace
kubectl get events -n skill-hub --sort-by='.lastTimestamp'

# If init container is stuck, check its logs
kubectl logs <pod-name> -n skill-hub -c wait-for-db

# If Ingress has no ADDRESS, check the LB controller logs
kubectl logs -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller

# Restart a deployment
kubectl rollout restart deployment <deployment-name> -n skill-hub

# Delete and recreate everything
kubectl delete -f . -n skill-hub
kubectl apply -f .
```

---

## 1.16 Monitoring: Prometheus + Grafana (Manual Setup)

### 1.16.1 Create Monitoring Namespace

```bash
cat << 'EOF' > 07-monitoring-namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: monitoring
EOF

kubectl apply -f 07-monitoring-namespace.yaml
```

### 1.16.2 Deploy Prometheus

```bash
cat << 'EOF' > 08-prometheus.yaml
# Prometheus ConfigMap
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-config
  namespace: monitoring
data:
  prometheus.yml: |
    global:
      scrape_interval: 15s
      evaluation_interval: 15s

    scrape_configs:
      - job_name: 'prometheus'
        static_configs:
          - targets: ['localhost:9090']

      - job_name: 'kubernetes-nodes'
        kubernetes_sd_configs:
          - role: node
        relabel_configs:
          - action: labelmap
            regex: __meta_kubernetes_node_label_(.+)

      - job_name: 'kubernetes-pods'
        kubernetes_sd_configs:
          - role: pod
        relabel_configs:
          - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
            action: keep
            regex: true
          - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_path]
            action: replace
            target_label: __metrics_path__
            regex: (.+)
          - source_labels: [__address__, __meta_kubernetes_pod_annotation_prometheus_io_port]
            action: replace
            regex: ([^:]+)(?::\d+)?;(\d+)
            replacement: $1:$2
            target_label: __address__
          - action: labelmap
            regex: __meta_kubernetes_pod_label_(.+)
          - source_labels: [__meta_kubernetes_namespace]
            action: replace
            target_label: kubernetes_namespace
          - source_labels: [__meta_kubernetes_pod_name]
            action: replace
            target_label: kubernetes_pod_name

      - job_name: 'kubernetes-services'
        kubernetes_sd_configs:
          - role: service
        relabel_configs:
          - source_labels: [__meta_kubernetes_service_annotation_prometheus_io_scrape]
            action: keep
            regex: true
          - source_labels: [__meta_kubernetes_namespace]
            action: replace
            target_label: kubernetes_namespace
          - source_labels: [__meta_kubernetes_service_name]
            action: replace
            target_label: kubernetes_service_name
---
# Prometheus RBAC
apiVersion: v1
kind: ServiceAccount
metadata:
  name: prometheus
  namespace: monitoring
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: prometheus
rules:
  - apiGroups: [""]
    resources: ["nodes", "nodes/proxy", "services", "endpoints", "pods"]
    verbs: ["get", "list", "watch"]
  - apiGroups: ["extensions"]
    resources: ["ingresses"]
    verbs: ["get", "list", "watch"]
  - nonResourceURLs: ["/metrics"]
    verbs: ["get"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: prometheus
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: prometheus
subjects:
  - kind: ServiceAccount
    name: prometheus
    namespace: monitoring
---
# Prometheus PVC
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: prometheus-storage
  namespace: monitoring
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: ebs-gp3
  resources:
    requests:
      storage: 10Gi
---
# Prometheus Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: prometheus
  namespace: monitoring
spec:
  replicas: 1
  selector:
    matchLabels:
      app: prometheus
  template:
    metadata:
      labels:
        app: prometheus
    spec:
      serviceAccountName: prometheus
      securityContext:
        fsGroup: 65534
        runAsUser: 65534
        runAsNonRoot: true
      containers:
        - name: prometheus
          image: prom/prometheus:v2.50.1
          args:
            - "--config.file=/etc/prometheus/prometheus.yml"
            - "--storage.tsdb.path=/prometheus"
            - "--storage.tsdb.retention.time=15d"
            - "--web.enable-lifecycle"
          ports:
            - containerPort: 9090
          volumeMounts:
            - name: config
              mountPath: /etc/prometheus
            - name: storage
              mountPath: /prometheus
          resources:
            requests:
              cpu: "100m"
              memory: "256Mi"
            limits:
              cpu: "500m"
              memory: "512Mi"
      volumes:
        - name: config
          configMap:
            name: prometheus-config
        - name: storage
          persistentVolumeClaim:
            claimName: prometheus-storage
---
# Prometheus Service
apiVersion: v1
kind: Service
metadata:
  name: prometheus
  namespace: monitoring
spec:
  selector:
    app: prometheus
  ports:
    - port: 9090
      targetPort: 9090
  type: ClusterIP
EOF

kubectl apply -f 08-prometheus.yaml
```

### 1.16.3 Deploy Grafana

```bash
cat << 'EOF' > 09-grafana.yaml
# Grafana ConfigMap for Datasources
apiVersion: v1
kind: ConfigMap
metadata:
  name: grafana-datasources
  namespace: monitoring
data:
  datasources.yaml: |
    apiVersion: 1
    datasources:
      - name: Prometheus
        type: prometheus
        access: proxy
        url: http://prometheus:9090
        isDefault: true
---
# Grafana PVC
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: grafana-storage
  namespace: monitoring
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: ebs-gp3
  resources:
    requests:
      storage: 5Gi
---
# Grafana Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: grafana
  namespace: monitoring
spec:
  replicas: 1
  selector:
    matchLabels:
      app: grafana
  template:
    metadata:
      labels:
        app: grafana
    spec:
      securityContext:
        fsGroup: 472
        runAsUser: 472
      containers:
        - name: grafana
          image: grafana/grafana:10.3.3
          ports:
            - containerPort: 3000
          env:
            - name: GF_SECURITY_ADMIN_USER
              value: "admin"
            - name: GF_SECURITY_ADMIN_PASSWORD
              value: "admin123"
          volumeMounts:
            - name: storage
              mountPath: /var/lib/grafana
            - name: datasources
              mountPath: /etc/grafana/provisioning/datasources
          resources:
            requests:
              cpu: "100m"
              memory: "128Mi"
            limits:
              cpu: "300m"
              memory: "256Mi"
      volumes:
        - name: storage
          persistentVolumeClaim:
            claimName: grafana-storage
        - name: datasources
          configMap:
            name: grafana-datasources
---
# Grafana Service
apiVersion: v1
kind: Service
metadata:
  name: grafana
  namespace: monitoring
spec:
  selector:
    app: grafana
  ports:
    - port: 3000
      targetPort: 3000
  type: LoadBalancer
EOF

kubectl apply -f 09-grafana.yaml
```

### 1.16.4 Access Grafana

```bash
# Get the Grafana LoadBalancer URL
kubectl get svc grafana -n monitoring

# Wait for EXTERNAL-IP to appear (1-2 minutes)
# Open in browser: http://<EXTERNAL-IP>:3000
# Login: admin / admin123

# Import a Kubernetes dashboard:
# 1. Click + (top right) -> Import
# 2. Enter dashboard ID: 15661 (Kubernetes Cluster Monitoring)
# 3. Select Prometheus as data source
# 4. Click Import
```

---

## 1.17 Cleanup Phase 1 (When Done Learning)

```bash
# Delete application
kubectl delete -f ~/k8s-manifests/ --ignore-not-found

# Delete monitoring
kubectl delete namespace monitoring

# Delete the namespace
kubectl delete namespace skill-hub

# Delete the EKS node group (from AWS Console)
# EKS -> skillhub-cluster -> Compute -> select node group -> Delete

# Delete the EKS cluster (from AWS Console)
# EKS -> skillhub-cluster -> Delete cluster

# Terminate EC2 instance
# EC2 -> Instances -> select skillhub-mgmt-server -> Terminate

# Delete ECR repositories
for repo in auth-service course-service user-service notification-service api-gateway frontend-service; do
  aws ecr delete-repository --repository-name skillhub/${repo} --region ap-south-1 --force
done

# Delete CloudFormation VPC stack
# CloudFormation -> select skillhub-eks-vpc -> Delete

# Delete IAM roles (remove policies first, then delete role)
# IAM -> Roles -> select each role -> Detach policies -> Delete role
```

---

# PHASE 2: HELM CHARTS

> Goal: Replace raw Kubernetes manifests with Helm charts for templated, reusable, version-controlled deployments.
>
> Infrastructure: Same EKS cluster, node groups, EC2 from Phase 1. Only the deployment method changes.

---

## 2.1 Helm Concepts

**What is Helm?** Helm is the package manager for Kubernetes. Like apt for Ubuntu or pip for Python, Helm packages Kubernetes manifests into reusable "charts".

**Key terms:**
- **Chart**: A package of Kubernetes YAML templates + configuration
- **Release**: A running instance of a chart on a cluster
- **values.yaml**: The configuration file where you set all variables
- **templates/**: Directory containing Kubernetes YAML files with Go template syntax ({{ .Values.xxx }})

**Why Helm?**
- No more copying and pasting YAML — use variables
- Easy rollback: `helm rollback <release> <revision>`
- Easy upgrade: `helm upgrade <release> <chart>`
- Share charts with your team

---

## 2.2 Create the Helm Chart

```bash
mkdir -p ~/skill-hub-helm
cd ~/skill-hub-helm

# Create the chart scaffold
helm create skill-hub

# This creates:
# skill-hub/
#   Chart.yaml          - Chart metadata
#   values.yaml         - Default configuration values
#   templates/          - Kubernetes manifest templates
#     deployment.yaml
#     service.yaml
#     ingress.yaml
#     ...
#   charts/             - Sub-charts (dependencies)

# Remove the default templates (we will write our own)
rm -rf skill-hub/templates/*
rm -f skill-hub/values.yaml
```

### 2.2.1 Chart.yaml

```bash
cat << 'EOF' > skill-hub/Chart.yaml
apiVersion: v2
name: skill-hub
description: Skill Hub Connect - A skill-sharing platform
type: application
version: 1.0.0
appVersion: "1.0.0"
keywords:
  - skill-hub
  - microservices
  - fastapi
maintainers:
  - name: Balu
EOF
```

### 2.2.2 values.yaml

This file contains ALL configurable values for your entire application.

```bash
cat << 'EOF' > skill-hub/values.yaml
# Global settings
global:
  namespace: skill-hub
  imageRegistry: ""  # Set to <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com
  imageTag: "v1.0.0"
  imagePullPolicy: IfNotPresent

# ==================== DATABASES ====================
databases:
  auth:
    name: auth-db
    image: postgres:15-alpine
    port: 5432
    user: authuser
    password: authpass
    database: auth_db
    storage: 10Gi
    storageClass: ebs-gp3
    resources:
      requests:
        cpu: "100m"
        memory: "128Mi"
      limits:
        cpu: "300m"
        memory: "256Mi"

  skill:
    name: skill-db
    image: postgres:15-alpine
    port: 5432
    user: skilluser
    password: skillpass
    database: skill_db
    storage: 10Gi
    storageClass: ebs-gp3
    resources:
      requests:
        cpu: "100m"
        memory: "128Mi"
      limits:
        cpu: "300m"
        memory: "256Mi"

  notification:
    name: notification-db
    image: postgres:15-alpine
    port: 5432
    user: notifyuser
    password: notifypass
    database: notification_db
    storage: 10Gi
    storageClass: ebs-gp3
    resources:
      requests:
        cpu: "100m"
        memory: "128Mi"
      limits:
        cpu: "300m"
        memory: "256Mi"

# ==================== SERVICES ====================
services:
  authService:
    name: auth-service
    image: skillhub/auth-service
    port: 8001
    replicas: 1
    resources:
      requests:
        cpu: "100m"
        memory: "64Mi"
      limits:
        cpu: "400m"
        memory: "128Mi"

  courseService:
    name: course-service
    image: skillhub/course-service
    port: 8002
    replicas: 1
    resources:
      requests:
        cpu: "100m"
        memory: "64Mi"
      limits:
        cpu: "400m"
        memory: "128Mi"

  userService:
    name: user-service
    image: skillhub/user-service
    port: 8005
    replicas: 1
    resources:
      requests:
        cpu: "100m"
        memory: "64Mi"
      limits:
        cpu: "400m"
        memory: "128Mi"

  notificationService:
    name: notification-service
    image: skillhub/notification-service
    port: 8006
    replicas: 1
    resources:
      requests:
        cpu: "100m"
        memory: "64Mi"
      limits:
        cpu: "400m"
        memory: "128Mi"

  apiGateway:
    name: api-gateway
    image: skillhub/api-gateway
    port: 8000
    replicas: 1
    resources:
      requests:
        cpu: "100m"
        memory: "64Mi"
      limits:
        cpu: "500m"
        memory: "256Mi"

  frontend:
    name: frontend-service
    image: skillhub/frontend-service
    port: 5173
    replicas: 1
    resources:
      requests:
        cpu: "50m"
        memory: "64Mi"
      limits:
        cpu: "200m"
        memory: "128Mi"

# ==================== APP CONFIG ====================
config:
  jwtAlgorithm: "HS256"
  accessTokenExpireMinutes: "1440"
  smtpServer: "smtp.gmail.com"
  smtpPort: "587"
  fromEmail: "noreply@skillhub.com"

secrets:
  jwtSecret: "your-secret-key-change-in-production"
  smtpUser: ""
  smtpPassword: ""

# ==================== INGRESS ====================
ingress:
  enabled: true
  className: alb
  annotations:
    kubernetes.io/ingress.class: alb
    alb.ingress.kubernetes.io/scheme: internet-facing
    alb.ingress.kubernetes.io/target-type: ip
    alb.ingress.kubernetes.io/listen-ports: '[{"HTTP": 80}]'
    alb.ingress.kubernetes.io/group.name: skillhub

# ==================== MONITORING ====================
monitoring:
  enabled: true
EOF
```

### 2.2.3 Helper Templates

```bash
cat << 'EOF' > skill-hub/templates/_helpers.tpl
{{/*
Common labels
*/}}
{{- define "skill-hub.labels" -}}
app.kubernetes.io/managed-by: Helm
app.kubernetes.io/part-of: skill-hub
helm.sh/chart: {{ .Chart.Name }}-{{ .Chart.Version }}
{{- end }}

{{/*
Full image path
*/}}
{{- define "skill-hub.image" -}}
{{- if .Values.global.imageRegistry -}}
{{ .Values.global.imageRegistry }}/{{ .image }}:{{ .Values.global.imageTag }}
{{- else -}}
{{ .image }}:{{ .Values.global.imageTag }}
{{- end -}}
{{- end }}
EOF
```

### 2.2.4 Namespace Template

```bash
cat << 'EOF' > skill-hub/templates/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: {{ .Values.global.namespace }}
  labels:
    {{- include "skill-hub.labels" . | nindent 4 }}
EOF
```

### 2.2.5 Secrets Template

```bash
cat << 'EOF' > skill-hub/templates/secrets.yaml
apiVersion: v1
kind: Secret
metadata:
  name: db-secrets
  namespace: {{ .Values.global.namespace }}
  labels:
    {{- include "skill-hub.labels" . | nindent 4 }}
type: Opaque
stringData:
  auth-db-user: {{ .Values.databases.auth.user | quote }}
  auth-db-password: {{ .Values.databases.auth.password | quote }}
  auth-db-name: {{ .Values.databases.auth.database | quote }}
  skill-db-user: {{ .Values.databases.skill.user | quote }}
  skill-db-password: {{ .Values.databases.skill.password | quote }}
  skill-db-name: {{ .Values.databases.skill.database | quote }}
  notification-db-user: {{ .Values.databases.notification.user | quote }}
  notification-db-password: {{ .Values.databases.notification.password | quote }}
  notification-db-name: {{ .Values.databases.notification.database | quote }}
---
apiVersion: v1
kind: Secret
metadata:
  name: app-secrets
  namespace: {{ .Values.global.namespace }}
  labels:
    {{- include "skill-hub.labels" . | nindent 4 }}
type: Opaque
stringData:
  jwt-secret: {{ .Values.secrets.jwtSecret | quote }}
  smtp-user: {{ .Values.secrets.smtpUser | quote }}
  smtp-password: {{ .Values.secrets.smtpPassword | quote }}
EOF
```

### 2.2.6 ConfigMap Template

```bash
cat << 'EOF' > skill-hub/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
  namespace: {{ .Values.global.namespace }}
  labels:
    {{- include "skill-hub.labels" . | nindent 4 }}
data:
  AUTH_SERVICE_URL: "http://{{ .Values.services.authService.name }}:{{ .Values.services.authService.port }}"
  COURSE_SERVICE_URL: "http://{{ .Values.services.courseService.name }}:{{ .Values.services.courseService.port }}"
  USER_SERVICE_URL: "http://{{ .Values.services.userService.name }}:{{ .Values.services.userService.port }}"
  NOTIFICATION_SERVICE_URL: "http://{{ .Values.services.notificationService.name }}:{{ .Values.services.notificationService.port }}"
  JWT_ALGORITHM: {{ .Values.config.jwtAlgorithm | quote }}
  ACCESS_TOKEN_EXPIRE_MINUTES: {{ .Values.config.accessTokenExpireMinutes | quote }}
  SMTP_SERVER: {{ .Values.config.smtpServer | quote }}
  SMTP_PORT: {{ .Values.config.smtpPort | quote }}
  FROM_EMAIL: {{ .Values.config.fromEmail | quote }}
EOF
```

### 2.2.7 Database StatefulSets Template

```bash
cat << 'EOF' > skill-hub/templates/databases.yaml
{{- range $key, $db := .Values.databases }}
---
apiVersion: v1
kind: Service
metadata:
  name: {{ $db.name }}
  namespace: {{ $.Values.global.namespace }}
  labels:
    app: {{ $db.name }}
    {{- include "skill-hub.labels" $ | nindent 4 }}
spec:
  ports:
    - port: {{ $db.port }}
      targetPort: {{ $db.port }}
  clusterIP: None
  selector:
    app: {{ $db.name }}
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: {{ $db.name }}
  namespace: {{ $.Values.global.namespace }}
  labels:
    app: {{ $db.name }}
    {{- include "skill-hub.labels" $ | nindent 4 }}
spec:
  serviceName: {{ $db.name }}
  replicas: 1
  selector:
    matchLabels:
      app: {{ $db.name }}
  template:
    metadata:
      labels:
        app: {{ $db.name }}
    spec:
      containers:
        - name: postgres
          image: {{ $db.image }}
          ports:
            - containerPort: {{ $db.port }}
          env:
            - name: POSTGRES_USER
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: {{ $key }}-db-user
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: {{ $key }}-db-password
            - name: POSTGRES_DB
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: {{ $key }}-db-name
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          volumeMounts:
            - name: {{ $db.name }}-storage
              mountPath: /var/lib/postgresql/data
          resources:
            {{- toYaml $db.resources | nindent 12 }}
          readinessProbe:
            exec:
              command: ["pg_isready", "-U", {{ $db.user | quote }}]
            initialDelaySeconds: 5
            periodSeconds: 10
          livenessProbe:
            exec:
              command: ["pg_isready", "-U", {{ $db.user | quote }}]
            initialDelaySeconds: 30
            periodSeconds: 30
  volumeClaimTemplates:
    - metadata:
        name: {{ $db.name }}-storage
      spec:
        accessModes: ["ReadWriteOnce"]
        storageClassName: {{ $db.storageClass }}
        resources:
          requests:
            storage: {{ $db.storage }}
{{- end }}
EOF
```

### 2.2.8 Deployments Template

```bash
cat << 'EOF' > skill-hub/templates/deployments.yaml
# ==================== NOTIFICATION SERVICE ====================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Values.services.notificationService.name }}
  namespace: {{ .Values.global.namespace }}
  labels:
    app: {{ .Values.services.notificationService.name }}
    {{- include "skill-hub.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.services.notificationService.replicas }}
  selector:
    matchLabels:
      app: {{ .Values.services.notificationService.name }}
  template:
    metadata:
      labels:
        app: {{ .Values.services.notificationService.name }}
    spec:
      containers:
        - name: {{ .Values.services.notificationService.name }}
          image: {{ .Values.global.imageRegistry }}/{{ .Values.services.notificationService.image }}:{{ .Values.global.imageTag }}
          imagePullPolicy: {{ .Values.global.imagePullPolicy }}
          ports:
            - containerPort: {{ .Values.services.notificationService.port }}
          env:
            - name: NOTIFICATION_DB_USER
              valueFrom: { secretKeyRef: { name: db-secrets, key: notification-db-user } }
            - name: NOTIFICATION_DB_PASSWORD
              valueFrom: { secretKeyRef: { name: db-secrets, key: notification-db-password } }
            - name: NOTIFICATION_DB_NAME
              valueFrom: { secretKeyRef: { name: db-secrets, key: notification-db-name } }
            - name: DATABASE_URL
              value: "postgresql://$(NOTIFICATION_DB_USER):$(NOTIFICATION_DB_PASSWORD)@{{ .Values.databases.notification.name }}:5432/$(NOTIFICATION_DB_NAME)"
            - name: SMTP_SERVER
              valueFrom: { configMapKeyRef: { name: app-config, key: SMTP_SERVER } }
            - name: SMTP_PORT
              valueFrom: { configMapKeyRef: { name: app-config, key: SMTP_PORT } }
            - name: SMTP_USER
              valueFrom: { secretKeyRef: { name: app-secrets, key: smtp-user } }
            - name: SMTP_PASSWORD
              valueFrom: { secretKeyRef: { name: app-secrets, key: smtp-password } }
            - name: FROM_EMAIL
              valueFrom: { configMapKeyRef: { name: app-config, key: FROM_EMAIL } }
          resources:
            {{- toYaml .Values.services.notificationService.resources | nindent 12 }}
          readinessProbe:
            httpGet: { path: /health, port: {{ .Values.services.notificationService.port }} }
            initialDelaySeconds: 10
            periodSeconds: 15
          livenessProbe:
            httpGet: { path: /health, port: {{ .Values.services.notificationService.port }} }
            initialDelaySeconds: 30
            periodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: {{ .Values.services.notificationService.name }}
  namespace: {{ .Values.global.namespace }}
spec:
  selector:
    app: {{ .Values.services.notificationService.name }}
  ports:
    - port: {{ .Values.services.notificationService.port }}
      targetPort: {{ .Values.services.notificationService.port }}
  type: ClusterIP
---
# ==================== AUTH SERVICE ====================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Values.services.authService.name }}
  namespace: {{ .Values.global.namespace }}
  labels:
    app: {{ .Values.services.authService.name }}
    {{- include "skill-hub.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.services.authService.replicas }}
  selector:
    matchLabels:
      app: {{ .Values.services.authService.name }}
  template:
    metadata:
      labels:
        app: {{ .Values.services.authService.name }}
    spec:
      initContainers:
        - name: wait-for-db
          image: {{ .Values.databases.auth.image }}
          command: ['sh', '-c', 'until pg_isready -h {{ .Values.databases.auth.name }} -U {{ .Values.databases.auth.user }}; do sleep 2; done']
      containers:
        - name: {{ .Values.services.authService.name }}
          image: {{ .Values.global.imageRegistry }}/{{ .Values.services.authService.image }}:{{ .Values.global.imageTag }}
          imagePullPolicy: {{ .Values.global.imagePullPolicy }}
          ports:
            - containerPort: {{ .Values.services.authService.port }}
          env:
            - name: AUTH_DB_USER
              valueFrom: { secretKeyRef: { name: db-secrets, key: auth-db-user } }
            - name: AUTH_DB_PASSWORD
              valueFrom: { secretKeyRef: { name: db-secrets, key: auth-db-password } }
            - name: AUTH_DB_NAME
              valueFrom: { secretKeyRef: { name: db-secrets, key: auth-db-name } }
            - name: DATABASE_URL
              value: "postgresql://$(AUTH_DB_USER):$(AUTH_DB_PASSWORD)@{{ .Values.databases.auth.name }}:5432/$(AUTH_DB_NAME)"
            - name: JWT_SECRET
              valueFrom: { secretKeyRef: { name: app-secrets, key: jwt-secret } }
            - name: JWT_ALGORITHM
              valueFrom: { configMapKeyRef: { name: app-config, key: JWT_ALGORITHM } }
            - name: ACCESS_TOKEN_EXPIRE_MINUTES
              valueFrom: { configMapKeyRef: { name: app-config, key: ACCESS_TOKEN_EXPIRE_MINUTES } }
            - name: NOTIFICATION_SERVICE_URL
              valueFrom: { configMapKeyRef: { name: app-config, key: NOTIFICATION_SERVICE_URL } }
          resources:
            {{- toYaml .Values.services.authService.resources | nindent 12 }}
          readinessProbe:
            httpGet: { path: /health, port: {{ .Values.services.authService.port }} }
            initialDelaySeconds: 10
            periodSeconds: 15
          livenessProbe:
            httpGet: { path: /health, port: {{ .Values.services.authService.port }} }
            initialDelaySeconds: 30
            periodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: {{ .Values.services.authService.name }}
  namespace: {{ .Values.global.namespace }}
spec:
  selector:
    app: {{ .Values.services.authService.name }}
  ports:
    - port: {{ .Values.services.authService.port }}
      targetPort: {{ .Values.services.authService.port }}
  type: ClusterIP
---
# ==================== COURSE SERVICE ====================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Values.services.courseService.name }}
  namespace: {{ .Values.global.namespace }}
  labels:
    app: {{ .Values.services.courseService.name }}
    {{- include "skill-hub.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.services.courseService.replicas }}
  selector:
    matchLabels:
      app: {{ .Values.services.courseService.name }}
  template:
    metadata:
      labels:
        app: {{ .Values.services.courseService.name }}
    spec:
      initContainers:
        - name: wait-for-db
          image: {{ .Values.databases.skill.image }}
          command: ['sh', '-c', 'until pg_isready -h {{ .Values.databases.skill.name }} -U {{ .Values.databases.skill.user }}; do sleep 2; done']
      containers:
        - name: {{ .Values.services.courseService.name }}
          image: {{ .Values.global.imageRegistry }}/{{ .Values.services.courseService.image }}:{{ .Values.global.imageTag }}
          imagePullPolicy: {{ .Values.global.imagePullPolicy }}
          ports:
            - containerPort: {{ .Values.services.courseService.port }}
          env:
            - name: SKILL_DB_USER
              valueFrom: { secretKeyRef: { name: db-secrets, key: skill-db-user } }
            - name: SKILL_DB_PASSWORD
              valueFrom: { secretKeyRef: { name: db-secrets, key: skill-db-password } }
            - name: SKILL_DB_NAME
              valueFrom: { secretKeyRef: { name: db-secrets, key: skill-db-name } }
            - name: DATABASE_URL
              value: "postgresql://$(SKILL_DB_USER):$(SKILL_DB_PASSWORD)@{{ .Values.databases.skill.name }}:5432/$(SKILL_DB_NAME)"
          resources:
            {{- toYaml .Values.services.courseService.resources | nindent 12 }}
          readinessProbe:
            httpGet: { path: /health, port: {{ .Values.services.courseService.port }} }
            initialDelaySeconds: 10
            periodSeconds: 15
          livenessProbe:
            httpGet: { path: /health, port: {{ .Values.services.courseService.port }} }
            initialDelaySeconds: 30
            periodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: {{ .Values.services.courseService.name }}
  namespace: {{ .Values.global.namespace }}
spec:
  selector:
    app: {{ .Values.services.courseService.name }}
  ports:
    - port: {{ .Values.services.courseService.port }}
      targetPort: {{ .Values.services.courseService.port }}
  type: ClusterIP
---
# ==================== USER SERVICE ====================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Values.services.userService.name }}
  namespace: {{ .Values.global.namespace }}
  labels:
    app: {{ .Values.services.userService.name }}
    {{- include "skill-hub.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.services.userService.replicas }}
  selector:
    matchLabels:
      app: {{ .Values.services.userService.name }}
  template:
    metadata:
      labels:
        app: {{ .Values.services.userService.name }}
    spec:
      initContainers:
        - name: wait-for-db
          image: {{ .Values.databases.auth.image }}
          command: ['sh', '-c', 'until pg_isready -h {{ .Values.databases.auth.name }} -U {{ .Values.databases.auth.user }}; do sleep 2; done']
      containers:
        - name: {{ .Values.services.userService.name }}
          image: {{ .Values.global.imageRegistry }}/{{ .Values.services.userService.image }}:{{ .Values.global.imageTag }}
          imagePullPolicy: {{ .Values.global.imagePullPolicy }}
          ports:
            - containerPort: {{ .Values.services.userService.port }}
          env:
            - name: AUTH_DB_USER
              valueFrom: { secretKeyRef: { name: db-secrets, key: auth-db-user } }
            - name: AUTH_DB_PASSWORD
              valueFrom: { secretKeyRef: { name: db-secrets, key: auth-db-password } }
            - name: AUTH_DB_NAME
              valueFrom: { secretKeyRef: { name: db-secrets, key: auth-db-name } }
            - name: DATABASE_URL
              value: "postgresql://$(AUTH_DB_USER):$(AUTH_DB_PASSWORD)@{{ .Values.databases.auth.name }}:5432/$(AUTH_DB_NAME)"
          resources:
            {{- toYaml .Values.services.userService.resources | nindent 12 }}
          readinessProbe:
            httpGet: { path: /health, port: {{ .Values.services.userService.port }} }
            initialDelaySeconds: 10
            periodSeconds: 15
          livenessProbe:
            httpGet: { path: /health, port: {{ .Values.services.userService.port }} }
            initialDelaySeconds: 30
            periodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: {{ .Values.services.userService.name }}
  namespace: {{ .Values.global.namespace }}
spec:
  selector:
    app: {{ .Values.services.userService.name }}
  ports:
    - port: {{ .Values.services.userService.port }}
      targetPort: {{ .Values.services.userService.port }}
  type: ClusterIP
---
# ==================== API GATEWAY ====================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Values.services.apiGateway.name }}
  namespace: {{ .Values.global.namespace }}
  labels:
    app: {{ .Values.services.apiGateway.name }}
    {{- include "skill-hub.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.services.apiGateway.replicas }}
  selector:
    matchLabels:
      app: {{ .Values.services.apiGateway.name }}
  template:
    metadata:
      labels:
        app: {{ .Values.services.apiGateway.name }}
    spec:
      containers:
        - name: {{ .Values.services.apiGateway.name }}
          image: {{ .Values.global.imageRegistry }}/{{ .Values.services.apiGateway.image }}:{{ .Values.global.imageTag }}
          imagePullPolicy: {{ .Values.global.imagePullPolicy }}
          ports:
            - containerPort: {{ .Values.services.apiGateway.port }}
          env:
            - name: AUTH_SERVICE_URL
              valueFrom: { configMapKeyRef: { name: app-config, key: AUTH_SERVICE_URL } }
            - name: COURSE_SERVICE_URL
              valueFrom: { configMapKeyRef: { name: app-config, key: COURSE_SERVICE_URL } }
            - name: USER_SERVICE_URL
              valueFrom: { configMapKeyRef: { name: app-config, key: USER_SERVICE_URL } }
            - name: NOTIFICATION_SERVICE_URL
              valueFrom: { configMapKeyRef: { name: app-config, key: NOTIFICATION_SERVICE_URL } }
          resources:
            {{- toYaml .Values.services.apiGateway.resources | nindent 12 }}
          readinessProbe:
            httpGet: { path: /health, port: {{ .Values.services.apiGateway.port }} }
            initialDelaySeconds: 15
            periodSeconds: 15
          livenessProbe:
            httpGet: { path: /health, port: {{ .Values.services.apiGateway.port }} }
            initialDelaySeconds: 30
            periodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: {{ .Values.services.apiGateway.name }}
  namespace: {{ .Values.global.namespace }}
spec:
  selector:
    app: {{ .Values.services.apiGateway.name }}
  ports:
    - port: {{ .Values.services.apiGateway.port }}
      targetPort: {{ .Values.services.apiGateway.port }}
  type: ClusterIP
---
# ==================== FRONTEND SERVICE ====================
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Values.services.frontend.name }}
  namespace: {{ .Values.global.namespace }}
  labels:
    app: {{ .Values.services.frontend.name }}
    {{- include "skill-hub.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.services.frontend.replicas }}
  selector:
    matchLabels:
      app: {{ .Values.services.frontend.name }}
  template:
    metadata:
      labels:
        app: {{ .Values.services.frontend.name }}
    spec:
      containers:
        - name: {{ .Values.services.frontend.name }}
          image: {{ .Values.global.imageRegistry }}/{{ .Values.services.frontend.image }}:{{ .Values.global.imageTag }}
          imagePullPolicy: {{ .Values.global.imagePullPolicy }}
          ports:
            - containerPort: {{ .Values.services.frontend.port }}
          resources:
            {{- toYaml .Values.services.frontend.resources | nindent 12 }}
          readinessProbe:
            httpGet: { path: /, port: {{ .Values.services.frontend.port }} }
            initialDelaySeconds: 5
            periodSeconds: 10
          livenessProbe:
            httpGet: { path: /, port: {{ .Values.services.frontend.port }} }
            initialDelaySeconds: 10
            periodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: {{ .Values.services.frontend.name }}
  namespace: {{ .Values.global.namespace }}
spec:
  selector:
    app: {{ .Values.services.frontend.name }}
  ports:
    - port: {{ .Values.services.frontend.port }}
      targetPort: {{ .Values.services.frontend.port }}
  type: ClusterIP
EOF
```

### 2.2.9 Ingress Template

```bash
cat << 'EOF' > skill-hub/templates/ingress.yaml
{{- if .Values.ingress.enabled }}
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: skillhub-ingress
  namespace: {{ .Values.global.namespace }}
  annotations:
    {{- toYaml .Values.ingress.annotations | nindent 4 }}
  labels:
    {{- include "skill-hub.labels" . | nindent 4 }}
spec:
  rules:
    - http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: {{ .Values.services.apiGateway.name }}
                port:
                  number: {{ .Values.services.apiGateway.port }}
          - path: /auth
            pathType: Prefix
            backend:
              service:
                name: {{ .Values.services.apiGateway.name }}
                port:
                  number: {{ .Values.services.apiGateway.port }}
          - path: /health
            pathType: Prefix
            backend:
              service:
                name: {{ .Values.services.apiGateway.name }}
                port:
                  number: {{ .Values.services.apiGateway.port }}
          - path: /
            pathType: Prefix
            backend:
              service:
                name: {{ .Values.services.frontend.name }}
                port:
                  number: {{ .Values.services.frontend.port }}
{{- end }}
EOF
```

---

## 2.3 Deploy with Helm

```bash
cd ~/skill-hub-helm

# Set your ECR registry
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)

# Dry run first (preview what will be created)
helm template skill-hub ./skill-hub \
  --set global.imageRegistry=${ACCOUNT_ID}.dkr.ecr.ap-south-1.amazonaws.com

# Install the release
helm install skill-hub ./skill-hub \
  --set global.imageRegistry=${ACCOUNT_ID}.dkr.ecr.ap-south-1.amazonaws.com \
  --wait --timeout 5m

# Check release status
helm list
helm status skill-hub

# Check all pods
kubectl get pods -n skill-hub

# Check the Ingress URL
kubectl get ingress -n skill-hub
```

### Helm Operations

```bash
# Upgrade (e.g., change image tag to v2.0.0)
helm upgrade skill-hub ./skill-hub \
  --set global.imageRegistry=${ACCOUNT_ID}.dkr.ecr.ap-south-1.amazonaws.com \
  --set global.imageTag=v2.0.0

# Rollback to previous version
helm rollback skill-hub 1

# See release history
helm history skill-hub

# Uninstall everything
helm uninstall skill-hub
```

---

## 2.4 Monitoring with Helm (kube-prometheus-stack)

This is the industry-standard way to deploy Prometheus + Grafana on Kubernetes.

```bash
# Add the Helm repo
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update

# Create monitoring namespace
kubectl create namespace monitoring

# Install kube-prometheus-stack
helm install monitoring prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  --set grafana.adminPassword=admin123 \
  --set prometheus.prometheusSpec.retention=15d \
  --set prometheus.prometheusSpec.storageSpec.volumeClaimTemplate.spec.storageClassName=ebs-gp3 \
  --set prometheus.prometheusSpec.storageSpec.volumeClaimTemplate.spec.resources.requests.storage=10Gi \
  --set grafana.persistence.enabled=true \
  --set grafana.persistence.storageClassName=ebs-gp3 \
  --set grafana.persistence.size=5Gi \
  --set grafana.service.type=LoadBalancer \
  --wait --timeout 10m

# Get Grafana URL
kubectl get svc monitoring-grafana -n monitoring

# Login: admin / admin123
# Pre-built dashboards are already included!
# Go to Dashboards -> Browse -> You will see K8s dashboards ready to use
```

---

## 2.5 Cleanup Phase 2

```bash
# Uninstall the application
helm uninstall skill-hub

# Uninstall monitoring
helm uninstall monitoring -n monitoring
kubectl delete namespace monitoring

# Delete PVCs
kubectl delete pvc --all -n skill-hub
kubectl delete namespace skill-hub
```

---

# PHASE 3: HELM + ARGOCD (GITOPS)

> Goal: Deploy ArgoCD and let it manage deployments from your Git repository. When you push a change to Git, ArgoCD automatically deploys it to the cluster.
>
> Infrastructure: Same EKS cluster from Phase 1/2.

---

## 3.1 What is ArgoCD?

ArgoCD is a GitOps continuous delivery tool for Kubernetes. Instead of running `helm install` or `kubectl apply` manually, you tell ArgoCD: "Watch this Git repository and keep the cluster in sync with whatever is in Git."

**Key concepts:**
- **Application**: An ArgoCD resource that maps a Git repo path to a Kubernetes namespace
- **Sync**: The process of applying Git state to the cluster
- **Auto-Sync**: ArgoCD automatically applies changes when it detects a Git commit
- **Self-Heal**: ArgoCD reverts manual changes made directly to the cluster

---

## 3.2 Push Helm Chart to GitHub

First, your Helm chart needs to be in your Git repository.

```bash
# On your EC2 instance
cd ~/skill-hub

# Create the helm chart directory inside the repo
mkdir -p helm/skill-hub
cp -r ~/skill-hub-helm/skill-hub/* helm/skill-hub/

# Push to GitHub
git add helm/
git commit -m "Add Helm chart for Kubernetes deployment"
git push origin main
```

Your repo structure should now look like:

```
skill-hub/
  microservices/
    auth_service/
    course_service/
    ...
  helm/
    skill-hub/
      Chart.yaml
      values.yaml
      templates/
        ...
```

---

## 3.3 Install ArgoCD

```bash
# Create ArgoCD namespace
kubectl create namespace argocd

# Install ArgoCD
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# Wait for all pods to be ready
kubectl wait --for=condition=ready pod --all -n argocd --timeout=300s

# Check all ArgoCD pods
kubectl get pods -n argocd
```

### 3.3.1 Expose ArgoCD UI

```bash
# Option 1: LoadBalancer (easiest for EKS)
kubectl patch svc argocd-server -n argocd -p '{"spec": {"type": "LoadBalancer"}}'

# Get the URL
kubectl get svc argocd-server -n argocd
# Wait for EXTERNAL-IP to appear

# Option 2: Port-forward from EC2 (if you want to save on LoadBalancer costs)
kubectl port-forward svc/argocd-server -n argocd 8080:443 --address 0.0.0.0 &
# Then open http://<EC2-PUBLIC-IP>:8080
# Make sure port 8080 is open in the EC2 security group
```

### 3.3.2 Login to ArgoCD

```bash
# Install ArgoCD CLI
curl -sSL -o argocd-linux-amd64 https://github.com/argoproj/argo-cd/releases/latest/download/argocd-linux-amd64
sudo install -m 555 argocd-linux-amd64 /usr/local/bin/argocd

# Get the initial admin password
ARGOCD_PASSWORD=$(kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d)
echo "ArgoCD Password: ${ARGOCD_PASSWORD}"

# Login via CLI
ARGOCD_URL=$(kubectl get svc argocd-server -n argocd -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
argocd login ${ARGOCD_URL} --username admin --password ${ARGOCD_PASSWORD} --insecure

# Change the password (recommended)
argocd account update-password --current-password ${ARGOCD_PASSWORD} --new-password YourNewPassword123

# Login to ArgoCD UI in browser:
# URL: https://<ARGOCD_URL>
# Username: admin
# Password: <the password you just got>
```

---

## 3.4 Connect GitHub Repository to ArgoCD

```bash
# Add your repository (public repo — no credentials needed)
argocd repo add https://github.com/balureddy12/skill-hub.git

# If your repo is private, use a personal access token:
# argocd repo add https://github.com/balureddy12/skill-hub.git \
#   --username balureddy12 \
#   --password <YOUR-GITHUB-TOKEN>

# Verify
argocd repo list
```

---

## 3.5 Create ArgoCD Application for Skill-Hub

### 3.5.1 Via CLI

```bash
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)

argocd app create skill-hub \
  --repo https://github.com/balureddy12/skill-hub.git \
  --path helm/skill-hub \
  --dest-server https://kubernetes.default.svc \
  --dest-namespace skill-hub \
  --helm-set global.imageRegistry=${ACCOUNT_ID}.dkr.ecr.ap-south-1.amazonaws.com \
  --helm-set global.imageTag=v1.0.0 \
  --sync-policy automated \
  --auto-prune \
  --self-heal \
  --sync-option CreateNamespace=true

# Check the application status
argocd app get skill-hub

# Manual sync (if auto-sync is not working)
argocd app sync skill-hub
```

### 3.5.2 Via YAML Manifest (Alternative)

```bash
cat << EOF | kubectl apply -f -
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: skill-hub
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/balureddy12/skill-hub.git
    targetRevision: main
    path: helm/skill-hub
    helm:
      values: |
        global:
          imageRegistry: ${ACCOUNT_ID}.dkr.ecr.ap-south-1.amazonaws.com
          imageTag: v1.0.0
  destination:
    server: https://kubernetes.default.svc
    namespace: skill-hub
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
EOF
```

---

## 3.6 ArgoCD GitOps Workflow

Now, whenever you make a change and push to Git, ArgoCD will detect it and update the cluster.

### Example: Update image tag

```bash
# On your local machine or EC2
cd ~/skill-hub

# Build and push new image version
TAG=v2.0.0
docker build -t skillhub/auth-service:${TAG} -f microservices/auth_service/Dockerfile microservices/
docker tag skillhub/auth-service:${TAG} ${ACCOUNT_ID}.dkr.ecr.ap-south-1.amazonaws.com/skillhub/auth-service:${TAG}
docker push ${ACCOUNT_ID}.dkr.ecr.ap-south-1.amazonaws.com/skillhub/auth-service:${TAG}

# Update the image tag in values.yaml
sed -i 's/imageTag: "v1.0.0"/imageTag: "v2.0.0"/' helm/skill-hub/values.yaml

# Push to Git
git add helm/skill-hub/values.yaml
git commit -m "Update image tag to v2.0.0"
git push origin main

# ArgoCD will detect the change within 3 minutes and auto-sync
# Watch it in the ArgoCD UI or via CLI:
argocd app get skill-hub
kubectl get pods -n skill-hub -w
```

---

## 3.7 Monitoring via ArgoCD

Create an ArgoCD Application for the Prometheus/Grafana monitoring stack.

```bash
cat << 'EOF' | kubectl apply -f -
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: monitoring
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://prometheus-community.github.io/helm-charts
    chart: kube-prometheus-stack
    targetRevision: 57.2.0
    helm:
      values: |
        grafana:
          adminPassword: admin123
          service:
            type: LoadBalancer
          persistence:
            enabled: true
            storageClassName: ebs-gp3
            size: 5Gi
        prometheus:
          prometheusSpec:
            retention: 15d
            storageSpec:
              volumeClaimTemplate:
                spec:
                  storageClassName: ebs-gp3
                  resources:
                    requests:
                      storage: 10Gi
  destination:
    server: https://kubernetes.default.svc
    namespace: monitoring
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
      - ServerSideApply=true
EOF

# Check status
argocd app get monitoring
```

---

## 3.8 ArgoCD Useful Commands

```bash
# List all applications
argocd app list

# Get detailed status
argocd app get skill-hub

# See deployment history
argocd app history skill-hub

# Manual sync
argocd app sync skill-hub

# Rollback to a previous revision
argocd app rollback skill-hub <HISTORY-ID>

# Delete application (does not delete K8s resources)
argocd app delete skill-hub

# Delete application AND K8s resources
argocd app delete skill-hub --cascade
```

---

## 3.9 Cleanup Phase 3

```bash
# Delete ArgoCD applications
argocd app delete skill-hub --cascade -y
argocd app delete monitoring --cascade -y

# Delete ArgoCD itself
kubectl delete namespace argocd

# Delete remaining resources
kubectl delete namespace skill-hub
kubectl delete namespace monitoring
```

---

# PHASE 4: FULL AUTOMATION

> Goal: Two GitHub repositories, Terraform for infrastructure, Jenkins CI/CD with SonarQube, ArgoCD for GitOps, Prometheus + Grafana for monitoring.
>
> This is the production-grade setup.

---

## 4.1 Repository Structure

### Repository 1: `skill-hub` (Code Repo — already exists)

```
skill-hub/                          # github.com/balureddy12/skill-hub
  microservices/
    auth_service/
      Dockerfile
      auth_service.py
    course_service/
      Dockerfile
      course_service.py
    user_service/
      Dockerfile
      user_service.py
    notification_service/
      Dockerfile
      notification_service.py
    api_gateway/
      Dockerfile
      api_gateway.py
    frontend_service/
      Dockerfile
      src/
    shared/
    requirements.txt
    docker-compose.yml
  Jenkinsfile                        # CI/CD pipeline definition
```

### Repository 2: `skill-hub-infra` (Infrastructure Repo — new)

```
skill-hub-infra/                     # github.com/balureddy12/skill-hub-infra
  terraform/
    main.tf
    variables.tf
    outputs.tf
    vpc.tf
    eks.tf
    ecr.tf
    iam.tf
    ec2.tf
    providers.tf
    terraform.tfvars
  helm/
    skill-hub/
      Chart.yaml
      values.yaml
      templates/
  argocd/
    skill-hub-app.yaml
    monitoring-app.yaml
```

---

## 4.2 Create the Infrastructure Repo

```bash
# On your local machine
mkdir skill-hub-infra
cd skill-hub-infra
git init
```

---

## 4.3 Terraform: Infrastructure as Code

### 4.3.1 providers.tf

```bash
mkdir -p terraform
cat << 'EOF' > terraform/providers.tf
terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Store state in S3 (create this bucket manually first)
  # backend "s3" {
  #   bucket         = "skillhub-terraform-state"
  #   key            = "eks/terraform.tfstate"
  #   region         = "ap-south-1"
  #   dynamodb_table = "skillhub-terraform-lock"
  #   encrypt        = true
  # }
}

provider "aws" {
  region = var.aws_region
}
EOF
```

### 4.3.2 variables.tf

```bash
cat << 'EOF' > terraform/variables.tf
variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "ap-south-1"
}

variable "project_name" {
  description = "Project name for tagging"
  type        = string
  default     = "skillhub"
}

variable "cluster_name" {
  description = "EKS cluster name"
  type        = string
  default     = "skillhub-cluster"
}

variable "cluster_version" {
  description = "Kubernetes version"
  type        = string
  default     = "1.29"
}

variable "vpc_cidr" {
  description = "VPC CIDR block"
  type        = string
  default     = "10.0.0.0/16"
}

variable "node_instance_type" {
  description = "EC2 instance type for EKS nodes"
  type        = string
  default     = "t3.medium"
}

variable "node_desired_count" {
  description = "Desired number of nodes"
  type        = number
  default     = 2
}

variable "node_min_count" {
  description = "Minimum number of nodes"
  type        = number
  default     = 2
}

variable "node_max_count" {
  description = "Maximum number of nodes"
  type        = number
  default     = 3
}

variable "mgmt_instance_type" {
  description = "EC2 instance type for management server"
  type        = string
  default     = "t3.micro"
}

variable "ecr_repositories" {
  description = "List of ECR repository names"
  type        = list(string)
  default     = [
    "skillhub/auth-service",
    "skillhub/course-service",
    "skillhub/user-service",
    "skillhub/notification-service",
    "skillhub/api-gateway",
    "skillhub/frontend-service"
  ]
}
EOF
```

### 4.3.3 vpc.tf

```bash
cat << 'EOF' > terraform/vpc.tf
data "aws_availability_zones" "available" {
  state = "available"
}

resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name = "${var.project_name}-vpc"
  }
}

resource "aws_subnet" "public" {
  count                   = 2
  vpc_id                  = aws_vpc.main.id
  cidr_block              = cidrsubnet(var.vpc_cidr, 8, count.index)
  availability_zone       = data.aws_availability_zones.available.names[count.index]
  map_public_ip_on_launch = true

  tags = {
    Name                                        = "${var.project_name}-public-${count.index + 1}"
    "kubernetes.io/role/elb"                     = "1"
    "kubernetes.io/cluster/${var.cluster_name}"  = "shared"
  }
}

resource "aws_subnet" "private" {
  count             = 2
  vpc_id            = aws_vpc.main.id
  cidr_block        = cidrsubnet(var.vpc_cidr, 8, count.index + 10)
  availability_zone = data.aws_availability_zones.available.names[count.index]

  tags = {
    Name                                        = "${var.project_name}-private-${count.index + 1}"
    "kubernetes.io/role/internal-elb"            = "1"
    "kubernetes.io/cluster/${var.cluster_name}"  = "shared"
  }
}

resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id
  tags   = { Name = "${var.project_name}-igw" }
}

resource "aws_eip" "nat" {
  domain = "vpc"
  tags   = { Name = "${var.project_name}-nat-eip" }
}

resource "aws_nat_gateway" "main" {
  allocation_id = aws_eip.nat.id
  subnet_id     = aws_subnet.public[0].id
  tags          = { Name = "${var.project_name}-nat" }
  depends_on    = [aws_internet_gateway.main]
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.main.id
  }
  tags = { Name = "${var.project_name}-public-rt" }
}

resource "aws_route_table" "private" {
  vpc_id = aws_vpc.main.id
  route {
    cidr_block     = "0.0.0.0/0"
    nat_gateway_id = aws_nat_gateway.main.id
  }
  tags = { Name = "${var.project_name}-private-rt" }
}

resource "aws_route_table_association" "public" {
  count          = 2
  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

resource "aws_route_table_association" "private" {
  count          = 2
  subnet_id      = aws_subnet.private[count.index].id
  route_table_id = aws_route_table.private.id
}
EOF
```

### 4.3.4 iam.tf

```bash
cat << 'EOF' > terraform/iam.tf
# EKS Cluster Role
resource "aws_iam_role" "eks_cluster" {
  name = "${var.project_name}-eks-cluster-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action    = "sts:AssumeRole"
      Effect    = "Allow"
      Principal = { Service = "eks.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "eks_cluster_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSClusterPolicy"
  role       = aws_iam_role.eks_cluster.name
}

# EKS Node Group Role
resource "aws_iam_role" "eks_nodes" {
  name = "${var.project_name}-eks-node-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action    = "sts:AssumeRole"
      Effect    = "Allow"
      Principal = { Service = "ec2.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "eks_worker" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSWorkerNodePolicy"
  role       = aws_iam_role.eks_nodes.name
}

resource "aws_iam_role_policy_attachment" "eks_cni" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKS_CNI_Policy"
  role       = aws_iam_role.eks_nodes.name
}

resource "aws_iam_role_policy_attachment" "ecr_read" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly"
  role       = aws_iam_role.eks_nodes.name
}

# EBS CSI Driver Role
data "aws_iam_policy_document" "ebs_csi_assume" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]
    effect  = "Allow"
    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.eks.arn]
    }
    condition {
      test     = "StringEquals"
      variable = "${replace(aws_eks_cluster.main.identity[0].oidc[0].issuer, "https://", "")}:sub"
      values   = ["system:serviceaccount:kube-system:ebs-csi-controller-sa"]
    }
  }
}

resource "aws_iam_role" "ebs_csi" {
  name               = "${var.project_name}-ebs-csi-role"
  assume_role_policy = data.aws_iam_policy_document.ebs_csi_assume.json
}

resource "aws_iam_role_policy_attachment" "ebs_csi" {
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonEBSCSIDriverPolicy"
  role       = aws_iam_role.ebs_csi.name
}

# EC2 Management Server Role
resource "aws_iam_role" "mgmt_server" {
  name = "${var.project_name}-mgmt-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action    = "sts:AssumeRole"
      Effect    = "Allow"
      Principal = { Service = "ec2.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy" "mgmt_server" {
  name = "${var.project_name}-mgmt-policy"
  role = aws_iam_role.mgmt_server.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["eks:*", "ecr:*", "ec2:Describe*", "iam:GetRole", "iam:ListRoles",
                  "sts:GetCallerIdentity", "elasticloadbalancing:*", "logs:*"]
      Resource = "*"
    }]
  })
}

resource "aws_iam_instance_profile" "mgmt_server" {
  name = "${var.project_name}-mgmt-profile"
  role = aws_iam_role.mgmt_server.name
}
EOF
```

### 4.3.5 eks.tf

```bash
cat << 'EOF' > terraform/eks.tf
resource "aws_eks_cluster" "main" {
  name     = var.cluster_name
  role_arn = aws_iam_role.eks_cluster.arn
  version  = var.cluster_version

  vpc_config {
    subnet_ids              = concat(aws_subnet.public[*].id, aws_subnet.private[*].id)
    endpoint_private_access = true
    endpoint_public_access  = true
  }

  depends_on = [aws_iam_role_policy_attachment.eks_cluster_policy]

  tags = { Name = var.cluster_name }
}

resource "aws_eks_node_group" "main" {
  cluster_name    = aws_eks_cluster.main.name
  node_group_name = "${var.project_name}-nodes"
  node_role_arn   = aws_iam_role.eks_nodes.arn
  subnet_ids      = aws_subnet.private[*].id

  instance_types = [var.node_instance_type]
  disk_size      = 20

  scaling_config {
    desired_size = var.node_desired_count
    min_size     = var.node_min_count
    max_size     = var.node_max_count
  }

  depends_on = [
    aws_iam_role_policy_attachment.eks_worker,
    aws_iam_role_policy_attachment.eks_cni,
    aws_iam_role_policy_attachment.ecr_read,
  ]

  tags = { Name = "${var.project_name}-nodes" }
}

# OIDC Provider
data "tls_certificate" "eks" {
  url = aws_eks_cluster.main.identity[0].oidc[0].issuer
}

resource "aws_iam_openid_connect_provider" "eks" {
  client_id_list  = ["sts.amazonaws.com"]
  thumbprint_list = [data.tls_certificate.eks.certificates[0].sha1_fingerprint]
  url             = aws_eks_cluster.main.identity[0].oidc[0].issuer
}

# EBS CSI Driver Add-on
resource "aws_eks_addon" "ebs_csi" {
  cluster_name             = aws_eks_cluster.main.name
  addon_name               = "aws-ebs-csi-driver"
  service_account_role_arn = aws_iam_role.ebs_csi.arn

  depends_on = [aws_eks_node_group.main]
}

# EKS Access Entry for management server
resource "aws_eks_access_entry" "mgmt_server" {
  cluster_name  = aws_eks_cluster.main.name
  principal_arn = aws_iam_role.mgmt_server.arn
  type          = "STANDARD"
}

resource "aws_eks_access_policy_association" "mgmt_server" {
  cluster_name  = aws_eks_cluster.main.name
  policy_arn    = "arn:aws:eks::aws:cluster-access-policy/AmazonEKSClusterAdminPolicy"
  principal_arn = aws_iam_role.mgmt_server.arn

  access_scope {
    type = "cluster"
  }

  depends_on = [aws_eks_access_entry.mgmt_server]
}
EOF
```

### 4.3.6 ecr.tf

```bash
cat << 'EOF' > terraform/ecr.tf
resource "aws_ecr_repository" "services" {
  for_each = toset(var.ecr_repositories)

  name                 = each.value
  image_tag_mutability = "MUTABLE"
  force_delete         = true

  image_scanning_configuration {
    scan_on_push = true
  }

  tags = { Name = each.value }
}
EOF
```

### 4.3.7 ec2.tf

```bash
cat << 'EOF' > terraform/ec2.tf
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }
}

resource "aws_security_group" "mgmt" {
  name   = "${var.project_name}-mgmt-sg"
  vpc_id = aws_vpc.main.id

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 8080
    to_port     = 8080
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 9000
    to_port     = 9000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "${var.project_name}-mgmt-sg" }
}

resource "aws_key_pair" "mgmt" {
  key_name   = "${var.project_name}-key"
  public_key = file("~/.ssh/id_rsa.pub")
}

resource "aws_instance" "mgmt" {
  ami                         = data.aws_ami.ubuntu.id
  instance_type               = var.mgmt_instance_type
  subnet_id                   = aws_subnet.public[0].id
  vpc_security_group_ids      = [aws_security_group.mgmt.id]
  iam_instance_profile        = aws_iam_instance_profile.mgmt_server.name
  key_name                    = aws_key_pair.mgmt.key_name
  associate_public_ip_address = true

  root_block_device {
    volume_size = 30
    volume_type = "gp3"
  }

  user_data = <<-SCRIPT
    #!/bin/bash
    apt update && apt upgrade -y
    # Install AWS CLI
    curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
    apt install -y unzip
    unzip awscliv2.zip && ./aws/install
    # Install kubectl
    curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
    install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
    # Install eksctl
    ARCH=amd64; PLATFORM=$(uname -s)_$ARCH
    curl -sLO "https://github.com/eksctl-io/eksctl/releases/latest/download/eksctl_$PLATFORM.tar.gz"
    tar -xzf eksctl_$PLATFORM.tar.gz -C /tmp && mv /tmp/eksctl /usr/local/bin
    # Install Docker
    apt install -y docker.io
    usermod -aG docker ubuntu
    systemctl enable docker && systemctl start docker
    # Install Helm
    curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
    # Install Git
    apt install -y git
    # Configure kubeconfig
    su - ubuntu -c "aws eks update-kubeconfig --name ${var.cluster_name} --region ${var.aws_region}"
  SCRIPT

  tags = { Name = "${var.project_name}-mgmt-server" }

  depends_on = [aws_eks_node_group.main]
}
EOF
```

### 4.3.8 outputs.tf

```bash
cat << 'EOF' > terraform/outputs.tf
output "cluster_name" {
  value = aws_eks_cluster.main.name
}

output "cluster_endpoint" {
  value = aws_eks_cluster.main.endpoint
}

output "cluster_version" {
  value = aws_eks_cluster.main.version
}

output "mgmt_server_public_ip" {
  value = aws_instance.mgmt.public_ip
}

output "ecr_repositories" {
  value = { for k, v in aws_ecr_repository.services : k => v.repository_url }
}

output "vpc_id" {
  value = aws_vpc.main.id
}

output "oidc_provider_arn" {
  value = aws_iam_openid_connect_provider.eks.arn
}
EOF
```

### 4.3.9 Deploy Infrastructure with Terraform

```bash
cd terraform

# Initialize Terraform (downloads provider plugins)
terraform init

# Preview what will be created
terraform plan

# Apply (create everything)
terraform apply

# Type "yes" when prompted
# This takes 15-20 minutes (mostly waiting for EKS cluster)

# After completion, note the outputs:
terraform output
```

---

## 4.4 Copy Helm Chart to Infra Repo

```bash
cd ~/skill-hub-infra

# Copy the Helm chart from Phase 2/3
mkdir -p helm
cp -r ~/skill-hub-helm/skill-hub helm/

# Create ArgoCD application manifests
mkdir -p argocd
```

---

## 4.5 ArgoCD Application Manifests

### 4.5.1 Skill-Hub Application

```bash
cat << 'EOF' > argocd/skill-hub-app.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: skill-hub
  namespace: argocd
  finalizers:
    - resources-finalizer.argocd.argoproj.io
spec:
  project: default
  source:
    repoURL: https://github.com/balureddy12/skill-hub-infra.git
    targetRevision: main
    path: helm/skill-hub
    helm:
      valueFiles:
        - values.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: skill-hub
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
EOF
```

### 4.5.2 Monitoring Application

```bash
cat << 'EOF' > argocd/monitoring-app.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: monitoring
  namespace: argocd
  finalizers:
    - resources-finalizer.argocd.argoproj.io
spec:
  project: default
  source:
    repoURL: https://prometheus-community.github.io/helm-charts
    chart: kube-prometheus-stack
    targetRevision: 57.2.0
    helm:
      values: |
        grafana:
          adminPassword: admin123
          service:
            type: LoadBalancer
          persistence:
            enabled: true
            storageClassName: ebs-gp3
            size: 5Gi
        prometheus:
          prometheusSpec:
            retention: 15d
            storageSpec:
              volumeClaimTemplate:
                spec:
                  storageClassName: ebs-gp3
                  resources:
                    requests:
                      storage: 10Gi
  destination:
    server: https://kubernetes.default.svc
    namespace: monitoring
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
      - ServerSideApply=true
EOF
```

### 4.5.3 Push Infra Repo to GitHub

```bash
cd ~/skill-hub-infra

git add .
git commit -m "Initial infra repo: Terraform, Helm charts, ArgoCD configs"
git remote add origin https://github.com/balureddy12/skill-hub-infra.git
git push -u origin main
```

---

## 4.6 Install ArgoCD and Apply Applications

SSH into the management server and run:

```bash
# Install ArgoCD
kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
kubectl wait --for=condition=ready pod --all -n argocd --timeout=300s

# Expose ArgoCD
kubectl patch svc argocd-server -n argocd -p '{"spec": {"type": "LoadBalancer"}}'

# Get password
ARGOCD_PASSWORD=$(kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d)
echo "ArgoCD Password: ${ARGOCD_PASSWORD}"

# Add infra repo
argocd login $(kubectl get svc argocd-server -n argocd -o jsonpath='{.status.loadBalancer.ingress[0].hostname}') \
  --username admin --password ${ARGOCD_PASSWORD} --insecure

argocd repo add https://github.com/balureddy12/skill-hub-infra.git

# Apply ArgoCD application manifests
kubectl apply -f argocd/skill-hub-app.yaml
kubectl apply -f argocd/monitoring-app.yaml
```

---

## 4.7 Jenkins CI/CD Pipeline

### 4.7.1 Install Jenkins on EC2

```bash
# Install Java (Jenkins requires it)
sudo apt install -y openjdk-17-jdk

# Add Jenkins repo and install
curl -fsSL https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key | sudo tee /usr/share/keyrings/jenkins-keyring.asc > /dev/null
echo "deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/" | sudo tee /etc/apt/sources.list.d/jenkins.list > /dev/null
sudo apt update
sudo apt install -y jenkins

# Start Jenkins
sudo systemctl enable jenkins
sudo systemctl start jenkins

# Get initial password
sudo cat /var/lib/jenkins/secrets/initialAdminPassword

# Add jenkins user to docker group
sudo usermod -aG docker jenkins
sudo systemctl restart jenkins

# Access Jenkins at http://<EC2-PUBLIC-IP>:8080
# Use the initial password to unlock
# Install suggested plugins
# Create admin user
```

### 4.7.2 Install SonarQube via Docker

```bash
# Run SonarQube as a Docker container
docker run -d \
  --name sonarqube \
  --restart unless-stopped \
  -p 9000:9000 \
  -v sonarqube_data:/opt/sonarqube/data \
  -v sonarqube_logs:/opt/sonarqube/logs \
  sonarqube:lts-community

# Access SonarQube at http://<EC2-PUBLIC-IP>:9000
# Default login: admin / admin
# Change password on first login

# Create a project in SonarQube:
# 1. Click "Create Project" -> "Manually"
# 2. Project key: skill-hub
# 3. Display name: Skill Hub
# 4. Click "Set Up"
# 5. Generate a token -> copy it -> you need this for Jenkins
```

### 4.7.3 Configure Jenkins

**Install plugins** (Manage Jenkins -> Plugins -> Available):
- Docker Pipeline
- Pipeline: AWS Steps
- SonarQube Scanner
- Git

**Configure SonarQube in Jenkins**:
1. Manage Jenkins -> System -> SonarQube servers
2. Name: `sonarqube`
3. Server URL: `http://localhost:9000`
4. Authentication token: Add credentials -> Secret text -> paste the SonarQube token

**Configure AWS credentials in Jenkins**:
Since Jenkins runs on the EC2 instance with the IAM role, it inherits the permissions automatically. No additional AWS credential configuration is needed.

### 4.7.4 Jenkinsfile (in skill-hub code repo)

Create this file at the root of your `skill-hub` repository:

```bash
cat << 'JENKINSFILE' > ~/skill-hub/Jenkinsfile
pipeline {
    agent any

    environment {
        AWS_REGION       = 'ap-south-1'
        ECR_REGISTRY     = "${sh(script: 'aws sts get-caller-identity --query Account --output text', returnStdout: true).trim()}.dkr.ecr.ap-south-1.amazonaws.com"
        IMAGE_TAG        = "${BUILD_NUMBER}"
        INFRA_REPO       = 'https://github.com/balureddy12/skill-hub-infra.git'
        SONAR_PROJECT    = 'skill-hub'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo "Checked out branch: ${env.BRANCH_NAME ?: 'main'}"
            }
        }

        stage('SonarQube Analysis') {
            steps {
                script {
                    withSonarQubeEnv('sonarqube') {
                        sh """
                            # For Python projects, use sonar-scanner
                            # Install sonar-scanner if not present
                            if ! command -v sonar-scanner &> /dev/null; then
                                curl -sL https://binaries.sonarsource.com/Distribution/sonar-scanner-cli/sonar-scanner-cli-5.0.1.3006-linux.zip -o scanner.zip
                                unzip -q scanner.zip
                                export PATH=\$PWD/sonar-scanner-5.0.1.3006-linux/bin:\$PATH
                            fi

                            sonar-scanner \
                                -Dsonar.projectKey=${SONAR_PROJECT} \
                                -Dsonar.sources=microservices/ \
                                -Dsonar.exclusions=**/node_modules/**,**/__pycache__/**,**/frontend_service/dist/** \
                                -Dsonar.python.version=3.11
                        """
                    }
                }
            }
        }

        stage('Docker Login') {
            steps {
                sh "aws ecr get-login-password --region ${AWS_REGION} | docker login --username AWS --password-stdin ${ECR_REGISTRY}"
            }
        }

        stage('Build & Push Images') {
            steps {
                dir('microservices') {
                    script {
                        def services = [
                            [name: 'auth-service',         dockerfile: 'auth_service/Dockerfile',         context: '.'],
                            [name: 'course-service',       dockerfile: 'course_service/Dockerfile',       context: '.'],
                            [name: 'user-service',         dockerfile: 'user_service/Dockerfile',         context: '.'],
                            [name: 'notification-service', dockerfile: 'notification_service/Dockerfile', context: '.'],
                            [name: 'api-gateway',          dockerfile: 'api_gateway/Dockerfile',          context: '.'],
                            [name: 'frontend-service',     dockerfile: 'frontend_service/Dockerfile',     context: 'frontend_service/']
                        ]

                        for (svc in services) {
                            def fullImage = "${ECR_REGISTRY}/skillhub/${svc.name}:${IMAGE_TAG}"
                            sh "docker build -t ${fullImage} -f ${svc.dockerfile} ${svc.context}"
                            sh "docker push ${fullImage}"
                            echo "Pushed: ${fullImage}"
                        }
                    }
                }
            }
        }

        stage('Update Infra Repo') {
            steps {
                script {
                    sh """
                        # Clone infra repo
                        rm -rf infra-repo
                        git clone ${INFRA_REPO} infra-repo
                        cd infra-repo

                        # Update image tag in Helm values
                        sed -i 's|imageTag:.*|imageTag: "${IMAGE_TAG}"|' helm/skill-hub/values.yaml
                        sed -i 's|imageRegistry:.*|imageRegistry: "${ECR_REGISTRY}"|' helm/skill-hub/values.yaml

                        # Commit and push
                        git config user.email "jenkins@skillhub.com"
                        git config user.name "Jenkins CI"
                        git add .
                        git commit -m "Update image tag to ${IMAGE_TAG} [skip ci]"
                        git push origin main
                    """
                }
            }
        }
    }

    post {
        success {
            echo "Pipeline completed! ArgoCD will pick up the changes and deploy."
        }
        failure {
            echo "Pipeline failed! Check the logs above."
        }
        always {
            sh "docker system prune -f || true"
        }
    }
}
JENKINSFILE
```

### 4.7.5 Push Jenkinsfile to Code Repo

```bash
cd ~/skill-hub
git add Jenkinsfile
git commit -m "Add Jenkins CI/CD pipeline"
git push origin main
```

### 4.7.6 Create Jenkins Pipeline Job

1. Open Jenkins at `http://<EC2-PUBLIC-IP>:8080`
2. Click **New Item**
3. Name: `skill-hub-pipeline`
4. Type: **Pipeline**
5. Click **OK**
6. Configure:
   - **Pipeline** section:
     - Definition: `Pipeline script from SCM`
     - SCM: `Git`
     - Repository URL: `https://github.com/balureddy12/skill-hub.git`
     - Branch: `*/main`
     - Script Path: `Jenkinsfile`
7. Click **Save**
8. Click **Build Now** to trigger the first build

---

## 4.8 Complete CI/CD Flow

```
Developer pushes code to skill-hub repo
              |
              v
     Jenkins detects change
              |
              v
     Stage 1: Checkout code
              |
              v
     Stage 2: SonarQube scans code quality
              |
              v
     Stage 3: Docker builds all 6 images
              |
              v
     Stage 4: Push images to ECR with build number tag
              |
              v
     Stage 5: Update image tag in skill-hub-infra repo
              |
              v
     ArgoCD detects change in infra repo
              |
              v
     ArgoCD syncs: deploys new images to EKS
              |
              v
     Prometheus collects metrics
              |
              v
     Grafana displays dashboards
```

---

## 4.9 Cleanup Phase 4 (Destroy Everything)

```bash
# Delete ArgoCD applications first
argocd app delete skill-hub --cascade -y
argocd app delete monitoring --cascade -y

# Delete ArgoCD
kubectl delete namespace argocd

# Stop Jenkins and SonarQube
sudo systemctl stop jenkins
docker stop sonarqube && docker rm sonarqube

# Destroy all infrastructure with Terraform
cd ~/skill-hub-infra/terraform
terraform destroy
# Type "yes" when prompted
# This takes 10-15 minutes

# Delete ECR images (if not handled by Terraform force_delete)
# Delete the S3 state bucket if you created one
# Delete the GitHub infra repo if no longer needed
```

---

# QUICK REFERENCE

## Useful kubectl Commands

```bash
# Get everything in a namespace
kubectl get all -n skill-hub

# Watch pods in real-time
kubectl get pods -n skill-hub -w

# Get pod logs
kubectl logs -f <pod-name> -n skill-hub

# Get pod logs for crashed container
kubectl logs <pod-name> -n skill-hub --previous

# Execute into a pod
kubectl exec -it <pod-name> -n skill-hub -- /bin/sh

# Port forward (access a service locally)
kubectl port-forward svc/api-gateway 8000:8000 -n skill-hub

# Scale a deployment
kubectl scale deployment auth-service --replicas=3 -n skill-hub

# Check resource usage
kubectl top nodes
kubectl top pods -n skill-hub

# Describe a resource (see events and details)
kubectl describe pod <pod-name> -n skill-hub
kubectl describe node <node-name>
```

## Useful Helm Commands

```bash
helm list                          # List releases
helm status <release>              # Release status
helm history <release>             # Release history
helm rollback <release> <rev>      # Rollback
helm template <release> <chart>    # Preview YAML
helm upgrade <release> <chart>     # Upgrade
helm uninstall <release>           # Delete
```

## Useful ArgoCD Commands

```bash
argocd app list                    # List apps
argocd app get <app>               # App details
argocd app sync <app>              # Force sync
argocd app history <app>           # History
argocd app rollback <app> <id>     # Rollback
argocd app delete <app> --cascade  # Delete with resources
```

## AWS Cost Management

Running this setup in ap-south-1 costs approximately:

| Resource | Monthly Cost (USD) |
|----------|-------------------|
| EKS Cluster | ~$73 |
| 2x t3.medium nodes | ~$60 |
| 1x t3.micro mgmt server | ~$8 |
| NAT Gateway | ~$33 |
| EBS volumes (60GB total) | ~$6 |
| ALB | ~$18 |
| **Total** | **~$198/month** |

**To save money when not learning:**
1. Scale node group to 0: EKS Console -> Node group -> Edit -> Min=0, Desired=0
2. Stop EC2 management server (does not delete data)
3. Delete NAT Gateway (recreate later — saves $33/month)
4. Or run `terraform destroy` to delete everything

---

# PHASE COMPLETION CHECKLIST

## Phase 1: Manual
- [ ] IAM roles created (cluster, node, EC2)
- [ ] VPC with public/private subnets
- [ ] EKS cluster created and active
- [ ] Node group running (2 nodes)
- [ ] EC2 management server with all tools installed
- [ ] kubectl connected to cluster
- [ ] OIDC provider associated
- [ ] EBS CSI driver installed
- [ ] AWS LB Controller installed
- [ ] ECR repos created, images pushed
- [ ] All 9 K8s manifests applied
- [ ] All pods running
- [ ] ALB created, app accessible via browser
- [ ] Prometheus + Grafana running

## Phase 2: Helm
- [ ] Helm chart created with all templates
- [ ] values.yaml with all configurations
- [ ] helm install successful
- [ ] helm upgrade and rollback tested
- [ ] kube-prometheus-stack deployed via Helm

## Phase 3: ArgoCD
- [ ] ArgoCD installed and UI accessible
- [ ] Helm chart pushed to GitHub
- [ ] ArgoCD Application created
- [ ] Auto-sync working (push to Git -> auto deploy)
- [ ] Monitoring deployed via ArgoCD Application

## Phase 4: Full Automation
- [ ] skill-hub-infra repo created
- [ ] Terraform files created and applied
- [ ] All infrastructure provisioned via Terraform
- [ ] Jenkins installed and configured
- [ ] SonarQube installed and integrated
- [ ] Jenkinsfile created in code repo
- [ ] Pipeline: code push -> SonarQube -> Docker build -> ECR push -> infra repo update -> ArgoCD deploy
- [ ] Prometheus + Grafana monitoring active
- [ ] Full end-to-end flow verified
