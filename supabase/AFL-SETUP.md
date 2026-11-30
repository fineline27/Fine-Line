# AFL Supabase setup (small copy/paste chunks)

Supabase SQL Editor can be awkward with long files. **Do not paste one giant block** — run these **in order**, one file per query:

| Step | File | ~lines |
|------|------|--------|
| 1 | [`17a-afl-teams.sql`](17a-afl-teams.sql) | 45 |
| 2 | [`17b-afl-season-lock-rls.sql`](17b-afl-season-lock-rls.sql) | 90 |
| 3 | [`17c-afl-open-pool.sql`](17c-afl-open-pool.sql) | 75 |

**Picks show “Season locked” with no OVER/UNDER?** The database may still use the 2026 lock. Run [`update-afl-pick-unlock-2027.sql`](update-afl-pick-unlock-2027.sql), redeploy the app if needed, and hard-refresh — same pick flow as NBA (toggle, lock line, bonus, submit).

**Lines showing as blank or zero?** Re-run step 1 (`17a-afl-teams.sql`) — it updates O/U on existing rows. Or run `update-ou-lines-afl-2026.sql` only.

**Already have AFL teams?** Run only the steps you need. To refresh **O/U lines only** (~23 lines):

- [`update-ou-lines-afl-2026.sql`](update-ou-lines-afl-2026.sql)

## How to copy the whole file easily

1. **In Cursor** — open the file in this repo, click inside the editor, **Select All** (Cmd/Ctrl+A), copy.
2. **On GitHub** — open the file → **Raw** button → Select All in the browser tab, copy.
3. Raw URLs (after PR merges to `main`):
   - https://raw.githubusercontent.com/fineline27/Fine-Line/main/supabase/17a-afl-teams.sql
   - https://raw.githubusercontent.com/fineline27/Fine-Line/main/supabase/17b-afl-season-lock-rls.sql
   - https://raw.githubusercontent.com/fineline27/Fine-Line/main/supabase/17c-afl-open-pool.sql

The all-in-one file [`17-afl-setup.sql`](17-afl-setup.sql) is the same three steps concatenated — use it only if your editor can select it in one go.