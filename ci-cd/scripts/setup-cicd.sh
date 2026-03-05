#!/bin/bash

# CI/CD Setup Script - Tự động cấu hình toàn bộ hệ thống

set -e

echo "🚀 Starting CI/CD Setup..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check prerequisites
echo -e "${BLUE}📋 Checking prerequisites...${NC}"

command -v docker &> /dev/null || { echo "❌ Docker is required but not installed."; exit 1; }
command -v docker-compose &> /dev/null || { echo "❌ Docker Compose is required but not installed."; exit 1; }
command -v npm &> /dev/null || { echo "❌ npm is required but not installed."; exit 1; }

echo -e "${GREEN}✅ All prerequisites found${NC}"

# Create required directories
echo -e "${BLUE}📁 Creating directories...${NC}"
mkdir -p argocd k8s config tests/ui tests/api fixtures utils constants

# Install npm dependencies
echo -e "${BLUE}📦 Installing npm dependencies...${NC}"
npm install

# Create .env file if not exists
if [ ! -f .env ]; then
  echo -e "${BLUE}🔑 Creating .env file...${NC}"
  cat > .env << EOF
# Docker Registry
DOCKER_REGISTRY=localhost:5000
DOCKER_USERNAME=your-username
DOCKER_PASSWORD=your-password

# GitHub
GITHUB_TOKEN=your-github-token
GITHUB_USERNAME=your-github-username

# ArgoCD
ARGOCD_SERVER=localhost:8080
ARGOCD_TOKEN=your-argocd-token

# Jenkins
JENKINS_ADMIN_PASSWORD=admin

# SonarQube
SONARQUBE_HOST=http://localhost:9000
SONARQUBE_TOKEN=your-sonarqube-token

# Database
DB_HOST=postgres
DB_USER=test_user
DB_PASSWORD=test_password
DB_NAME=playwright_db
EOF
  echo -e "${GREEN}✅ .env file created${NC}"
fi

# Start Docker services
echo -e "${BLUE}🐳 Starting Docker services...${NC}"
docker-compose up -d

echo -e "${BLUE}⏳ Waiting for services to be ready...${NC}"
sleep 10

# Check service health
echo -e "${BLUE}🏥 Checking service health...${NC}"

services=("jenkins-master" "argocd-server" "sonarqube" "postgres-sonarqube" "docker-registry")

for service in "${services[@]}"; do
  if docker ps | grep -q "$service"; then
    echo -e "${GREEN}✅ $service is running${NC}"
  else
    echo -e "${RED}❌ $service failed to start${NC}"
  fi
done

# Initialize ArgoCD
echo -e "${BLUE}🔐 Initializing ArgoCD...${NC}"
docker exec -it argocd-server argocd login localhost:8080 --insecure --username admin --password admin || true

# Display access information
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo -e "${GREEN}🎉 CI/CD Setup Complete!${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo ""
echo "📍 Service URLs:"
echo "   Jenkins:      http://localhost:8080"
echo "   ArgoCD:       http://localhost:8081"
echo "   SonarQube:    http://localhost:9000"
echo "   Prometheus:   http://localhost:9090"
echo "   Grafana:      http://localhost:3000"
echo "   Docker Registry: localhost:5000"
echo ""
echo "🔑 Default Credentials:"
echo "   Jenkins Admin:      admin / admin"
echo "   ArgoCD Admin:       admin / admin"
echo "   SonarQube Admin:    admin / admin"
echo "   Grafana Admin:      admin / admin"
echo ""
echo "📚 Next Steps:"
echo "   1. Update .env file với credentials thực tế"
echo "   2. Configure GitHub webhook"
echo "   3. Setup SonarQube project"
echo "   4. Create Jenkins pipeline job"
echo "   5. Add Git repository to ArgoCD"
echo ""
echo -e "${BLUE}📖 For detailed setup guide, see: CICD_SETUP_GUIDE.md${NC}"
echo ""

# Display logs option
echo -e "${BLUE}View logs: docker-compose logs -f${NC}"
echo -e "${BLUE}Stop services: docker-compose down${NC}"
