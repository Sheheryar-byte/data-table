.PHONY: up down restart logs seed clean

# Detect which docker-compose command is available
DOCKER_COMPOSE := $(shell command -v docker-compose 2> /dev/null || echo "docker compose")

up:
	$(DOCKER_COMPOSE) up --build -d

down:
	$(DOCKER_COMPOSE) down

restart:
	$(DOCKER_COMPOSE) restart

logs:
	$(DOCKER_COMPOSE) logs -f

seed:
	curl -X POST http://localhost:8000/api/seed/generate/100000

seed-50k:
	curl -X POST http://localhost:8000/api/seed/generate/50000

seed-200k:
	curl -X POST http://localhost:8000/api/seed/generate/200000

clear-db:
	curl -X DELETE http://localhost:8000/api/seed/clear

clean:
	$(DOCKER_COMPOSE) down -v
	docker system prune -f

