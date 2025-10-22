#!/bin/bash
set -e

# Docker Hub deployment script for TRMNL Calendar

DOCKER_USERNAME="${DOCKER_USERNAME:-your-dockerhub-username}"
IMAGE_NAME="trmnl-calendar"
VERSION="${VERSION:-latest}"

echo "🐳 Building Docker image for Docker Hub..."
docker build -t ${DOCKER_USERNAME}/${IMAGE_NAME}:${VERSION} .

if [ "$VERSION" != "latest" ]; then
  echo "📌 Tagging as latest..."
  docker tag ${DOCKER_USERNAME}/${IMAGE_NAME}:${VERSION} ${DOCKER_USERNAME}/${IMAGE_NAME}:latest
fi

echo "🔐 Logging in to Docker Hub..."
docker login

echo "📤 Pushing to Docker Hub..."
docker push ${DOCKER_USERNAME}/${IMAGE_NAME}:${VERSION}

if [ "$VERSION" != "latest" ]; then
  docker push ${DOCKER_USERNAME}/${IMAGE_NAME}:latest
fi

echo "✅ Image pushed successfully!"
echo ""
echo "📋 To use in Nomad, update trmnl-calendar.nomad.hcl:"
echo "   image = \"${DOCKER_USERNAME}/${IMAGE_NAME}:${VERSION}\""
echo ""
echo "📋 To pull and run locally:"
echo "   docker pull ${DOCKER_USERNAME}/${IMAGE_NAME}:${VERSION}"
echo "   docker run -p 3000:3000 --env-file .env ${DOCKER_USERNAME}/${IMAGE_NAME}:${VERSION}"
