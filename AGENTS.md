<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Growth administration uses one protected workspace with search-param views and authenticated server functions; database guards remain the authority for approval and external execution.
- Growth saves use an invoker transactional RPC and revision-bound review RPC; why: child records stay atomic and stale approvals cannot approve edited content. External transport stays unavailable until a linked official connector and permissions are verified; no speculative OAuth/token implementation.
- Use the project-owned auth attacher in src/lib/auth-attacher.ts while the generated integration has none; never modify generated integration files.
- Header permissions use an authenticated server function calling has_role for context.userId, with an identity-scoped retryable cache; why: match Growth's authority without depending on browser table reads or product profiles.
- Opportunity applications change status only through the database guard (candidate: submit/withdraw) and the admin `review_application` function; never update review statuses directly. Why: candidates must not self-approve.
- Favorites and applications reference only published database opportunities (UUIDs); demo fiches stay in `src/lib/demo-data.ts`. Why: demo data must never pass as real.
- Favorites reads/mutations use authenticated server functions deriving user_id from context and owner-scoped RLS; hidden opportunities show only a removal affordance, never hidden content. Why: preserve private ownership and public visibility.
- Admin opportunity saves use the invoker SQL function with a row lock and a single transaction for fields and ordered criteria; why: failed or concurrent saves must not lose criteria, and RLS remains authoritative.
- Candidate draft saves/submissions use save_candidate_application with owner row locks; admin decisions retain review_application, and candidate views explicitly hide unpublished opportunity content. Why: concurrent saves must not overwrite a submitted dossier or bypass visibility.
- Ecosystem directory entries live in ecosystem_organizations, separate from individual profiles; a DB trigger forces draft on insert; status changes only through the has_role-checked ecosystem_transition function, which writes validation and audit to admin-only tables. Why: directory must never expose people or unverified entries.
- Public organization proposals use a separate private queue and narrow intake RPC; admin decision/notes RPCs write immutable audit and approval creates only an unverified draft atomically. Why: anonymous submissions must never bypass directory verification or expose moderation data.
- Opportunity status changes go only through set_opportunity_status (row lock + publish invariant in one transaction); triggers freeze published content. Why: publication rules must not depend on a separate check-then-update.
- Entrepreneur diagnostics are one private row per user (owner-only RLS); maturity is rule-based and explained, and opportunity matching uses only declared needs plus sector/region when the opportunity specifies them. Why: orientation tool, never a hidden score or eligibility claim.
- Notifications are server-generated only (application_events trigger + caller-scoped sync_my_notifications RPC, deduped by (user_id, dedupe_key)); users may only read and set read_at on their own rows. Why: users must never fabricate or see others' alerts.
- Academy learning content lives in typed modules separate from demo listings; only lesson completion persists, in owner-scoped learning_progress (read/insert own rows via authenticated server functions); exercises and quiz answers stay transient. Catalogue courses 2–10 must each provide their own theme-specific imported cover through AcademyCover (required src and alt); formation 1 keeps its unchanged reference markup. Why: no fake learning records, certification claims, or repeated placeholder covers.
- News articles use published-only public reads and admin-checked editorial RPCs for save, publish and archive; scheduled items require manual publication, and article bodies render only as escaped structured text. Why: private drafts must never leak and rich content or external URLs must not become an injection path.
- Commercial pages reuse the existing default/override merge and commercial RPCs; admin caches are identity-scoped and sensitive saves require confirmation. Why: keep one catalogue authority, private requests and audited manual activation without payment or entrepreneur gating.
- Insights reads use the admin-checked summary RPC with server-side small-group suppression; geographic extensions stay owner-readable only. Why: aggregated reporting must not expose private profiles.
- Insights traffic uses fixed daily counters through a narrow server function, never visitor identifiers or client-supplied counts; public opportunity views must reference published UUIDs. Why: measure openings, not unique people, without profiling.
- Optional geography is omitted from legacy profile upserts unless supplied; database defaults cover new rows. Why: older forms must not erase saved department or commune.

- Growth acquisition reuses proposal/review/manual-publication RPCs; transfers recheck approval and revision server-side, TikTok is video-only, and rates pair manual real measures by task/date/source/channel. Why: no stale exports, invented channel support or incomparable conversion rates.
- Growth media use a private bucket, immutable unique paths and revision-locked metadata RPCs; media changes increment the task revision and revoke approval. Signed previews expire; orphan cleanup never deletes linked files. Why: durable private assets must not bypass review or overwrite approved media.
- Home-screen support is manifest-only; app icons are opaque #003822 tiles showing the Africa map extracted pixel-for-pixel from the official logo asset in white (never redrawn; maskable variant keeps it inside the 80% safe zone), and installation UI uses browser availability/standalone state. Why: preserve branding without introducing offline caches.
- The install control is a fixed bottom-left button mounted once in __root (Assist sits bottom-right); it never claims success without the native prompt and falls back to manual browser instructions.
- Academy lesson navigation shares post-commit focus/scroll below the two-column breakpoint, with a return to the programme; why: stacked phone/tablet layouts must reveal selected content without changing progress or desktop navigation.

- Diagnostic full report is built only in server code (diagnostic-report.server.ts) after a paid+confirmed row in diagnostic_report_access, which clients can only read; price lives in src/lib/diagnostic-offer.ts. Why: paid content must never ship to or be unlockable by the browser.
- Commercial offer visibility is by audience: the DB (commercial_allowed_audiences from profiles role/has_role, RLS on commercial_offers, checks in submit_commercial_request and request_commercial_trial) is authoritative; server functions use the caller's verified session and also filter defaults. Why: professional offers must never reach other roles via URL or direct calls.
- Manual Plesk deployment uses vite.plesk.config.ts with Nitro node-server and app.cjs on Node >=22.12; keep the default Lovable adapter unchanged. Why: the sandbox forces its edge target, while Passenger needs a Node listener and a private server directory.
- The bottom navigation (BottomNav, mounted once in __root) renders only in installed standalone mode below the lg breakpoint and never on admin/Growth paths; it sets `data-bottom-nav` on <html>, and floating controls and the mobile menu offset themselves with `--bottom-nav-offset`. Why: web-tab behaviour stays unchanged and nothing sits under the bar.
