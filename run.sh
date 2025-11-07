#!/bin/bash
# Helper script to run docker-compose with sudo if needed

if docker ps > /dev/null 2>&1; then
    docker-compose "$@"
else
    sudo docker-compose "$@"
fi

