BACKEND_TEST ?= .venv/bin/python -m pytest
FRONTEND_TEST ?= npm test
# It also checks the scripts of the workflows, with the rules of the backend.
BACKEND_LINT ?= .venv/bin/python -m ruff check . ../.github/scripts
FRONTEND_LINT ?= npm run lint
FRONTEND_TYPE_CHECK ?= node_modules/.bin/tsc
FRONTEND_AUDIT ?= npm audit --audit-level=high
BACKEND_EXPORT ?= uv export --quiet --locked --all-groups --no-emit-project
PIP_AUDIT ?= .venv/bin/pip-audit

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

.PHONY: audit
# The export goes to a variable first: in a pipe, its failure would be ignored.
# Keep $$(...) on one line, as in protect-main.
audit:
	@status=0; \
	(cd frontend && $(FRONTEND_AUDIT)) || status=1; \
	(cd backend && packages=$$($(BACKEND_EXPORT)) && printf '%s\n' "$$packages" | $(PIP_AUDIT) -r /dev/stdin --disable-pip --require-hashes) || status=1; \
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
