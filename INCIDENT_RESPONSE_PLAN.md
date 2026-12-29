# INCIDENT RESPONSE PLAN — Dr. Ade Heryana Portfolio & Admin Portal

**Scope:** Cloudflare Workers, Cloudflare D1 (`ade-heryana-db`), Optional R2, and GitHub Repository.

---

## 1. Detection & Triage
Monitor for suspicious indicators in Cloudflare Workers Logs (`level: "SECURITY_AUDIT"`) and D1 `security_audit_logs`:
- Spikes in `login_failed` or `login_lockout_triggered` (`status_code = 429`).
- Unexpected `login_success` from unfamiliar `ip_hash` or outside normal hours.
- Repeated `unauthorized_admin_access` (`401`), `csrf_origin_rejected` (`403`), or `upload_rejected_invalid_type` (`400`).
- Unexpected `publication_deleted`, `activity_deleted`, or `media_uploaded` events.

## 2. Immediate Containment (First 15 Minutes)
1. **Invalidate All Active Admin Sessions:**
   - Rotate `ADMIN_JWT_SECRET` in **Cloudflare Dashboard → Worker → Settings → Variables and Secrets** (immediately invalidates all issued JWTs).
   - Revoke all D1 sessions:
     ```sql
     UPDATE admin_sessions SET revoked = 1;
     ```
2. **Rotate Admin Password:**
   - Generate a new salted hash locally:
     ```powershell
     npm run hash-password -- "<NewStrongPassword>"
     ```
   - Update `ADMIN_PASSWORD_HASH` in Cloudflare Secrets and remove any legacy `ADMIN_PASSWORD` secret.
3. **Block Malicious IPs (if active attack):**
   - Enable Cloudflare WAF **Under Attack Mode** or add IP/ASN block rules under **Security → WAF**.

## 3. Investigation & Eradication
1. Export recent audit entries from D1 (`SELECT * FROM security_audit_logs ORDER BY id DESC LIMIT 200;`).
2. Inspect `publications`, `opinions`, `activities`, and `media_files` for unauthorized modifications or uploads.
3. Verify GitHub repository commit history and Cloudflare Deployment logs for unauthorized code changes.

## 4. Recovery & Post-Incident Review
1. Restore clean D1 state using **Cloudflare D1 Time Travel** (`wrangler d1 time-travel restore`) to a timestamp prior to the incident.
2. Re-verify `/api/health`, `/admin` login, and security headers.
3. Document root cause, timeline, and preventive action items within 48 hours.
