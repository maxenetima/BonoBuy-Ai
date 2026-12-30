# BONOBUY AI — Security & Regression Test Plan (Store A vs Store B)

1. Create two isolated test accounts:
   - User A -> Store A (tenant A)
   - User B -> Store B (tenant B)
2. Verify User A CANNOT:
   - Read Store B orders, transactions, disputes, or evidence_items
   - Download Store B files from private bucket `evidence-private`
   - Modify or delete Store B records via IDOR URL/body edits
3. Verify Admin routes reject non-admin roles on the backend.
4. Verify audit_logs contain zero passwords, API keys, or card numbers.
5. Verify existing Bonobuy storefront files and database remain untouched.