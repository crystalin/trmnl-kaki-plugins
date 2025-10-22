# Makefile for TRMNL Calendar Service

# For Docker Hub: set DOCKER_USERNAME to your Docker Hub username
DOCKER_USERNAME ?= your-dockerhub-username
IMAGE_NAME ?= trmnl-calendar
VERSION ?= latest
IMAGE = $(DOCKER_USERNAME)/$(IMAGE_NAME):$(VERSION)

.PHONY: help build push deploy clean test

help:
	@echo "TRMNL Calendar Service - Makefile"
	@echo ""
	@echo "Usage:"
	@echo "  make build          Build Docker image"
	@echo "  make push           Login and push to Docker Hub"
	@echo "  make deploy         Deploy to Nomad"
	@echo "  make test           Test with docker-compose"
	@echo "  make clean          Stop and remove containers"
	@echo ""
	@echo "Environment:"
	@echo "  DOCKER_USERNAME=$(DOCKER_USERNAME)"
	@echo "  IMAGE=$(IMAGE)"
	@echo ""
	@echo "Example: make build push DOCKER_USERNAME=myuser VERSION=1.0.0"

build:
	docker build -t $(IMAGE) .

login:
	docker login

push: build login
	docker push $(IMAGE)
	@if [ "$(VERSION)" != "latest" ]; then \
		docker tag $(IMAGE) $(DOCKER_USERNAME)/$(IMAGE_NAME):latest; \
		docker push $(DOCKER_USERNAME)/$(IMAGE_NAME):latest; \
	fi

deploy: push
	nomad job run trmnl-calendar.nomad.hcl

test:
	docker-compose up --build

clean:
	docker-compose down
	docker rmi $(IMAGE) || true

logs:
	nomad alloc logs -f $$(nomad job status trmnl-calendar | grep running | head -1 | awk '{print $$1}')

status:
	nomad job status trmnl-calendar
