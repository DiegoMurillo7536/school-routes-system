BACKEND_TEST ?= .venv/bin/python -m pytest
FRONTEND_TEST ?= npm test
BACKEND_LINT ?= .venv/bin/python -m ruff check
FRONTEND_LINT ?= npm run lint
FRONTEND_TYPE_CHECK ?= node_modules/.bin/tsc

.PHONY: test
test:
	@status=0; \
	(cd backend && $(BACKEND_TEST)) || status=1; \
	(cd frontend && $(FRONTEND_TEST)) || status=1; \
	exit $$status

.PHONY: lint
lint:
	@status=0; \
	(cd backend && $(BACKEND_LINT)) || status=1; \
	(cd frontend && $(FRONTEND_LINT)) || status=1; \
	(cd frontend && $(FRONTEND_TYPE_CHECK)) || status=1; \
	exit $$status

.PHONY: protect-main
# Keep $$(...) on one line: make 3.81 (macOS) corrupts the recipe otherwise.
protect-main:
	@id=$$(gh api --paginate "repos/{owner}/{repo}/rulesets?includes_parents=false" --jq '.[] | select(.name == "main") | .id') || exit 1; \
	if [ -n "$$id" ]; then \
		gh api --method PUT "repos/{owner}/{repo}/rulesets/$$id" --input .github/rulesets/main.json; \
	else \
		gh api --method POST "repos/{owner}/{repo}/rulesets" --input .github/rulesets/main.json; \
	fi
