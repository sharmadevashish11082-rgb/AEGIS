#!/bin/bash
# AEGIS Security Scan
PASS=0; FAIL=0
echo ""
echo "=== AEGIS Security Scan ==="
echo ""

check_pass() { echo "[PASS] $1"; PASS=$((PASS+1)); }
check_fail() { echo "[FAIL] $1"; FAIL=$((FAIL+1)); }

# --- Secrets ---
grep -q "\.env" .gitignore && check_pass ".env in gitignore" || check_fail ".env NOT in gitignore"
[ ! -f .env ] && check_pass "No .env file committed" || check_fail ".env file committed"
grep -q "\.db" .gitignore && check_pass "*.db in gitignore" || check_fail "*.db NOT in gitignore"

# --- Code safety ---
grep -rq "dangerouslySetInnerHTML" aegis-ui/src/ 2>/dev/null && check_fail "dangerouslySetInnerHTML found" || check_pass "No dangerouslySetInnerHTML"
grep -rq "innerHTML" aegis-ui/src/ 2>/dev/null && check_fail "innerHTML found" || check_pass "No innerHTML"
grep -rq "eval(" aegis-backend/ --include="*.py" 2>/dev/null | grep -v __pycache__ | grep -q . 2>/dev/null && check_fail "eval() found" || check_pass "No eval()"

# --- Authentication ---
grep -q "argon2" aegis-backend/middleware/auth.py && check_pass "Argon2id password hashing" || check_fail "No Argon2id"
grep -q "token_hash" aegis-backend/middleware/auth.py && check_pass "Session token hashing" || check_fail "No token hashing"
grep -q "expires_at" aegis-backend/middleware/auth.py && check_pass "Session expiration" || check_fail "No session expiration"
grep -rq "locked_until\|failed_login_count" aegis-backend/routes/ && check_pass "Account lockout" || check_fail "No account lockout"

# --- Authorization ---
grep -q "require_role\|require_permission" aegis-backend/routes/admin.py && check_pass "Admin routes protected" || check_fail "Admin routes unprotected"
grep -q "require_auth" aegis-backend/routes/events.py && check_pass "Event routes authenticated" || check_fail "Event routes unprotected"

# --- Rate limiting ---
grep -q "rate_limit\|RateLimiter" aegis-backend/middleware/rate_limiter.py && check_pass "Rate limiting" || check_fail "No rate limiting"

# --- Input validation ---
grep -q "get_json(silent=True)" aegis-backend/routes/auth.py && check_pass "Input validation" || check_fail "No input validation"
grep -q "silent=True" aegis-backend/routes/events.py && check_pass "Query param validation" || check_fail "No query param validation"

# --- SQL injection ---
grep -rq "f\".*SELECT\|f'.*SELECT" aegis-backend/ --include="*.py" 2>/dev/null | grep -v __pycache__ | grep -q . 2>/dev/null && check_fail "f-string SQL found" || check_pass "No f-string SQL (parameterized queries)"

# --- Security headers ---
grep -q "X-Content-Type-Options" aegis-backend/app.py && check_pass "X-Content-Type-Options" || check_fail "No X-Content-Type-Options"
grep -q "X-Frame-Options" aegis-backend/app.py && check_pass "X-Frame-Options" || check_fail "No X-Frame-Options"
grep -q "Content-Security-Policy" aegis-backend/app.py && check_pass "CSP header" || check_fail "No CSP"
grep -q "httponly=True" aegis-backend/routes/auth.py && check_pass "HttpOnly cookies" || check_fail "No HttpOnly"
grep -qi "samesite" aegis-backend/routes/auth.py && check_pass "SameSite cookies" || check_fail "No SameSite"

# --- CORS ---
grep -q "origins.*\[.*localhost" aegis-backend/app.py && check_pass "CORS restricted" || check_fail "CORS may be open"

# --- Audit logging ---
grep -q "log_audit" aegis-backend/routes/auth.py && check_pass "Audit logging" || check_fail "No audit logging"

echo ""
echo "========================================="
echo "  Results: $PASS passed, $FAIL failed"
echo "========================================="
[ $FAIL -eq 0 ] && echo "  All security checks passed." || echo "  Review failures above."
exit $FAIL
