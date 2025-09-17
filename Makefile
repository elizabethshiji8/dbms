.PHONY: help run stop install

help:
	@echo "make run      # Start the app (foreground)"
	@echo "make install  # Create venv and install deps"
	@echo "make stop     # Kill server on port 5000"

install:
	python3 -m venv .venv
	. .venv/bin/activate && pip install -r backend/requirements.txt

run:
	./start.sh

stop:
	@if lsof -i :5000 -sTCP:LISTEN >/dev/null 2>&1; then \
		lsof -tiTCP:5000 -sTCP:LISTEN | xargs -r kill -9; \
		echo "stopped"; \
	else \
		echo "no server on port 5000"; \
	fi
