import { defineConfig } from "vitest/config";
import { resolve } from "node:path";

/**
 * Unit tests for the Service Proposal domain layer.
 *
 * SCOPE — deliberately narrow. Two test conventions coexist in this repository:
 *   1. `node:test` suites run via `npx tsx --test` — lib/calc/rebar.test.ts,
 *      lib/development/calc.test.ts. Pre-existing; NOT owned by this module.
 *   2. Vitest — this module (lib/proposals/**), added for the fee engine.
 *
 * The include glob is restricted to lib/proposals so Vitest never tries to collect the
 * node:test files (it finds no suite in them and fails). Consolidating the two conventions
 * is worth doing, but it is a separate change to code this module does not own.
 *
 * These modules have no I/O, no Prisma and no React, so no environment setup is needed.
 * Integration and end-to-end testing are separate concerns — see
 * docs/proposal-module/06-TEST-PLAN.md §2 and §4.
 *
 * The existing `npm run golden` / `verify:calc` regression scripts are unaffected.
 */
export default defineConfig({
  test: {
    // Files are named explicitly rather than broadened to `lib/**`: a wider glob
    // would collect the node:test suites described above, which Vitest can't run.
    include: [
      // Pure drawing take-off engine; explicitly scoped to avoid node:test suites.
      "lib/takeoff/**/*.test.ts",
      "components/auth/signup-form.test.tsx",
      "components/print/print-view-tracker.test.tsx",
      "lib/account-security/beta-code-request.test.ts",
      "lib/account-security/beta-code-signup.test.ts",
      "proxy.test.ts",
      "app/signup/actions.test.ts",
      "lib/proposals/**/*.test.ts",
      "lib/firm-identity.test.ts",
      // Emailing a service proposal: the message, and the guard that stops a
      // draft going to the client. Pure module, no Prisma, no React.
      "lib/proposals/proposal-email.test.ts",
      // Client acceptance by secure link (0.45.0): token, expiry, which statuses, the
      // form. Pure module, no Prisma, no React.
      "lib/proposals/acceptance.test.ts",
      "lib/documents/**/*.test.ts",
      // Copying coded tasks between projects' estimates. Named file, same reason
      // as every entry above: the module is pure, and it decides which fields
      // travel -- the part of that feature that can silently be wrong.
      "lib/estimates/copy-lines.test.ts",
      "lib/estimates/norm-task-draft.test.ts",
      "lib/estimates/section-sources.test.ts",
      // INTERACTIVE-GUIDE on the Estimates editor: the language gate, the step
      // order with its skip rule, and the card placement that keeps it on screen.
      "lib/estimates/interactive-guide.test.ts",
      // Guide narration (Fish Audio): the spoken form of all 29 cards, the cache
      // key, the step lookup that refuses free text, the dwell, and the proof
      // that the API key is in nothing sent to a browser. Pure modules.
      "lib/guide-narration/narration.test.ts",
      // INTERACTIVE-GUIDE engine and the Service Proposals guide: the two
      // definitions, the namespaced clip lookup that never crosses guides, every
      // card and its spoken form in Spanish and English. Named file, pure module.
      "lib/proposals/interactive-guide.test.ts",
      // New client: CLIENT NAME, EMAIL and CELL NUMBER. Pure rule shared by
      // saveClient and every create form. Named file, same reason as above.
      "lib/clients/new-client.test.ts",
      // Named file, not a `lib/schedule/**` sweep: the schedule module's other
      // code is protected and untested, and a directory glob here would be the
      // first step toward re-collecting the node:test suites described above.
      "lib/schedule/display-prefs.test.ts",
      "lib/schedule/budget.test.ts",
      // Drawing intake: named files for the same reason as the two above.
      "lib/drawings/extraction.test.ts",
      "lib/drawings/intake.test.ts",
      "lib/drawings/storage-key.test.ts",
      // Drawing Studio DS-0: the plot sheet read off the media box, and the
      // three-language classifier that says what kind of drawing a sheet is.
      "lib/drawings/paper.test.ts",
      "lib/drawings/sheet-type.test.ts",
      // Redline geometry: PDF user space, stroke thinning, clouds, measuring.
      "lib/drawings/markup.test.ts",
      // Re-proposal: what happens to a half-filled intake form when the
      // server's title-block reading lands after the filename's. Named file,
      // same reason as those above.
      "lib/drawings/proposal.test.ts",
      // The review register: citable references, ages against a supplied
      // moment, and who each open item sits with. Pure — rows in, register out.
      "lib/drawings/review-register.test.ts",
      // AI title-block reading (answer → draft → merge with the rules) and
      // set splitting (which pages, what names). Pure halves of the two
      // server features in lib/server/titleblock-ai.ts and pdf-pages.ts.
      "lib/drawings/ai-read.test.ts",
      "lib/drawings/set-split.test.ts",
      // Dashboard background manifest: named file, same reason as those above.
      "lib/dashboard/backgrounds.test.ts",
      // Section-aware backgrounds — the route→section resolver and the
      // per-section manifests. Named file, same reason as those above.
      "lib/dashboard/sections.test.ts",
      // Card transparency ladder + the validation that stands between the
      // free-form preferences blob and a CSS custom property. Named file, same
      // reason as every entry above.
      "lib/dashboard/glass.test.ts",
      // Password policy + the password-management role gate: named file, same
      // reason as those above. Pure module — no Prisma, no session, no bcrypt.
      "lib/password-policy.test.ts",
      // The findUnique tenant-scope tripwire: a static scan of lib/ and app/ for a
      // tenant-model findUnique whose `select` omits companyId (which makes the
      // extension's row-guard reject every row for every signed-in user). Named
      // file, same reason as those above — it reads source off disk, so it needs
      // no database and belongs in this pure-unit suite.
      "lib/tenant-scope-findunique.test.ts",
      // The honest-progress arithmetic behind <ProgressLoader />: stage weighting,
      // the cap that stops the bar reaching 100% before the work is done, and the
      // elapsed-time smoother. Named file, same reason as every entry above —
      // pure module, no React, no Prisma, no DOM.
      "lib/ui/progress-loader.test.ts",
      // LIST ZEBRA tripwire: a static scan of app/ and components/ for a table that
      // has neither the shared stripe class nor an entry in the commented
      // allow-list, plus the contrast arithmetic on the real token values in
      // app/globals.css. Named file, same reason as every entry above -- it reads
      // source off disk and needs no DOM.
      "lib/ui/zebra.test.ts",
      // Outbound document email. Four named files, same reason as every entry
      // above. None of them touches the network or the database: the two
      // lib/email modules are pure, and the other two mock their I/O at the
      // module edge — `@/lib/server/email` (the Resend wrapper) and `@/lib/db`
      // respectively. That matters more than usual here: RESEND_API_KEY is
      // empty in production, so a real send cannot be exercised anywhere, and
      // the database these would otherwise reach IS production.
      "lib/email/attachments.test.ts",
      "lib/email/recipients.test.ts",
      "lib/email/compose.test.ts",
      // The transport itself: what counts as sent, and which environment states
      // refuse to send at all. Named file, same reason as every entry above --
      // it mocks `resend` at the SDK constructor and `server-only` (which Next
      // supplies and Vitest cannot resolve), so it reaches no network.
      "lib/server/email.test.ts",
      "lib/server/document-email.test.ts",
      // The signup seed under the tenant scope that broke it (reads answer nothing
      // before there is a session). Prisma is faked; named file, as above.
      "lib/data/company-seed.test.ts",
      // The complete sample set (beta sample files). Named files: the plan as data
      // (contents, marking, numbering, arithmetic against the app's own
      // calculators), the fences around the unscoped Prisma client, and who may
      // install, remove or push it. No database; Prisma and the session are faked.
      "lib/samples/build.test.ts",
      "lib/samples/boundary.test.ts",
      "lib/samples/actions.test.ts",
      "lib/data/email-log.test.ts",
      // Account security: rate-limit rules and reset-token handling. Named files,
      // same reason as every entry above — pure modules, no Prisma, no requests.
      "lib/account-security/rate-limit-policy.test.ts",
      "lib/account-security/reset-token.test.ts",
      "lib/account-security/session-version.test.ts",
      "lib/account-security/verification-token.test.ts",
      // Who may change role, status and email on a member record. Named file, same
      // reason as every entry above — pure module, no Prisma, no session.
      "lib/team/member-write-policy.test.ts",
      // Security audit D-6: who may take the dangerous actions (Director / Admin
      // only), VIEWER read-only, no self-approved leave. Pure module, no Prisma.
      "lib/permissions/role-gates.test.ts",
      // Building Permit module. Three named files, same reason as every entry
      // above: the register arithmetic and the zod gate are pure, and the enum
      // tripwire reads prisma/schema.prisma off disk as text rather than
      // connecting to anything.
      // Who the minutes go to, and what the message says. Named file, same
      // reason as every entry above -- pure module, no Prisma, no React.
      "lib/meetings/recipients.test.ts",
      "lib/meetings/paths.test.ts",
      "lib/building-permits/register.test.ts",
      "lib/building-permits/schema.test.ts",
      "lib/building-permits/enums.test.ts",
      "lib/building-permits/letter-file.test.ts",
      "lib/building-permits/print-filter.test.ts",
      // Revision deadline: when the dashboard starts blinking, and when it stops. Pure.
      "lib/building-permits/revision-reminder.test.ts",
      // DISMISS on the dashboards' permit alerts: personal, tied to one date. Pure.
      "lib/building-permits/alert-dismissals.test.ts",
      // Permit DEADLINES: yellow, red inside 14 days, blinking inside 3. Pure.
      "lib/building-permits/deadlines.test.ts",
      // Process summary (SITREP): chronology, open actions, the AI dossier, and
      // the synopsis prompt and parser. Pure; the AI call itself is not tested here.
      "lib/building-permits/process-summary.test.ts",
      "lib/building-permits/synopsis.test.ts",
      // Letter files: the first is the letter, the rest its attachments. Pure.
      "lib/building-permits/letter-attachments.test.ts",
      // The BBO contained in a proposal price: pure money arithmetic, and the
      // per-milestone split the accounting side adds up every month.
      "lib/proposals/bbo.test.ts",
      // General Documents. The catalogue and its token renderer are pure data
      // and pure string work; the tests include a typo tripwire on every template.
      "lib/general-documents/catalogue.test.ts",
      // Documents written with AI: the request gate, the prompt, reading the
      // answer, and the issue gate on blanks. Pure; no network.
      "lib/general-documents/ai-draft.test.ts",
      // Finance. Invoice arithmetic (exact money, ageing, status from payments)
      // and the enum tripwire — both pure, no Prisma, no requests.
      "lib/finance/calc.test.ts",
      // Query-string lists: a repeated key (several ticked boxes) is an array.
      "lib/search-params.test.ts",
      // Service Proposal to project (Release D): blockers, discipline mapping,
      // phase order, contract value before tax.
      "lib/proposals/convert.test.ts",
      // The updater: when an open tab is told a newer release is deployed.
      "lib/update/check.test.ts",
      // Invoicing a proposal milestone: the tax is billed once, not twice.
      "lib/finance/proposal-billing.test.ts",
      // Credit notes: the one balance function (invoiceBalance) and the
      // over-credit guard. Named file, same reason as every entry above.
      "lib/finance/credit-notes.test.ts",
      "lib/finance/enums.test.ts",
      // Time and expense arithmetic: the week grid, what may still be billed,
      // and cost against worth per project. Same reason as every entry above —
      // named file, pure module.
      "lib/finance/timesheet.test.ts",
      // Turning approved work into invoice lines: the grouping and the guard.
      "lib/finance/billing.test.ts",
      // Construction contracts: the payment schedule's cent-exact allocation,
      // and the shape/emphasis rules the typesetter reads. Pure modules.
      "lib/contracts/schedule.test.ts",
      "lib/contracts/layout.test.ts",
      "lib/contracts/preflight.test.ts",
      // How a revision is numbered and what changed between two versions of one
      // contract. Pure: two documents in, a change list out.
      "lib/contracts/revision.test.ts",
      // Translation coverage: every literal t() string has Spanish and Dutch.
      // Reads source files as text; no React, no database.
      "lib/i18n/coverage.test.ts",
      // German, Chinese, Japanese, Portuguese: every area has exactly the
      // Spanish keys, placeholders survive, and every nav label is covered in
      // all six languages. Pure data, no React.
      "lib/i18n/full-coverage.test.ts",
      // Dates in the viewer's language; English unchanged. Pure Intl, no React.
      "lib/i18n/locale.test.ts",
      // Terms and Privacy: the version stamp an account records, and that the
      // proxy keeps both pages reachable signed out and on the beta host.
      "lib/legal/policy.test.ts",
      // Error tracking: the one-line log record and what it must never contain
      // (tokens, emails, keys). Pure, runtime-neutral.
      "lib/observability/error-record.test.ts",
      // Accounting export: date ranges, drafts left out, money format, and the
      // spreadsheet-formula guard on user-typed cells. Pure.
      "lib/finance/export.test.ts",
      // Tax report (BBO / BAVP): periods, per-currency sums, void/draft exclusion,
      // pro-rata cash basis, no-tax notes, the "tax" CSV. Pure.
      "lib/finance/tax-report.test.ts",
      // Two taxes on one invoice (BBO + BAVP): per-tax rounding, the INCLUSIVE
      // proportional split, credit notes, the tax report rows and the CSV columns. Pure.
      "lib/finance/two-taxes.test.ts",
      // Expense receipts: allowed types and size, server-chosen storage keys, who may
      // see and change one (frozen once invoiced). Pure.
      "lib/finance/receipt.test.ts",
      // Overdue chase: overdue = outstanding and past due (no drafts, no voids), one
      // group per client per currency, exact sums, the reminder text. Pure.
      "lib/finance/overdue.test.ts",
      "lib/finance/project-finance.test.ts",
      "lib/estimates/cover-fit.test.ts",
      // Office Dash board: project order + lamps, pipeline folding, permit deadlines, orders. Pure.
      "lib/officedash/board.test.ts",
      // Project archive/delete: confirmation match, link list, refusal order. Pure.
      "lib/projects/lifecycle.test.ts",
      // Project DEVELOPMENT: type list, tag text, tick-box/type/OTHER validation. Pure.
      "lib/projects/development.test.ts",
      // Project PHASES: validation, equal-weighted project progress, hours by phase. Pure.
      "lib/projects/phases.test.ts",
      "lib/finance/receivables.test.ts",
      // Finance overview (/finance): tiles per currency from the existing receivables
      // maths; firm-wide invoice settings (terms, bank details, T&C) parse + clamp; who
      // may void an invoice or delete a payment or a draft; the most-specific sidebar
      // item is the lit one. Pure.
      "lib/finance/hub.test.ts",
      "lib/finance/invoice-settings.test.ts",
      "lib/finance/invoice-permissions.test.ts",
      "lib/nav-active.test.ts",
      // Project ARCHITECTURE TYPE: type list, tag text, tick-box/type/OTHER validation. Pure.
      "lib/projects/architecture-type.test.ts",
      // /progressdash BUILD TIMELINE: days -> Gantt positions, the axis that grows with
      // today, the overall %, chip and phase colours, and a sanity check on the seeded data. Pure.
      "lib/progressdash/timeline.test.ts",
      // Bug/Wish Send button: its markup must survive a browser page translator (the
      // insertBefore crash of 11 OCT 2026). Rendered to a string, no DOM needed.
      "components/beta-report/send-button.test.tsx",
      // Bug/Wish submit: a failure reaches the tester as a plain sentence, never a raw error.
      "lib/beta-reports/submit-errors.test.ts",
      // Scheduling: wall-clock-as-UTC times, planned vs actual hours, the upcoming/past
      // split, SCH- numbering, and the zod gate with its enum/SQL agreement. Pure.
      "lib/scheduling/calc.test.ts",
      "lib/scheduling/schema.test.ts",
      // AEC-flow subscription billing (Stripe, D-5): webhook signature, status mapping,
      // accessFor, the Stripe REST wrapper (fetch mocked) and webhook idempotency /
      // ordering against an in-memory store. Pure, no Prisma, no network.
      "lib/billing/signature.test.ts",
      "lib/billing/status.test.ts",
      "lib/billing/stripe.test.ts",
      "lib/billing/webhook.test.ts",
      // Pay online (Stripe Connect): webhook signature verification, the pay
      // token and the checkout amount (money.ts), the REST calls against a fake
      // fetch, and the webhook -> payment mapping with its idempotency. Pure:
      // no Prisma, no network. Plus runAsCompany, which scopes the webhook.
      "lib/payments/stripe-signature.test.ts",
      "lib/payments/pay-link.test.ts",
      "lib/payments/stripe.test.ts",
      "lib/payments/webhook.test.ts",
      "lib/server/request-company.test.ts",
      // Connected apps (/api/v1, M.E.P.flow): the token's shape, hash, prefix and
      // Bearer parsing; authenticateApiToken's outcomes against a faked Prisma;
      // and the import payload's zod gate and its mapping to sections and lines.
      // Named files, same reason as every entry above. No database, no network.
      "lib/api-tokens/token.test.ts",
      "lib/server/api-token.test.ts",
      "lib/api/v1/estimate-import.test.ts",
      // Invoicing Phase B (0.38.0): the discount before tax (rounding, 100%, over
      // the subtotal, two taxes, inclusive), SENT as an open status, reversed
      // payments counting for nothing, RCT- and re-issue numbering; the
      // server-side PDFs read back out of the file (pages, "Page x of y", the
      // number and totals, REVERSED); and the rule that an invoice is stamped
      // SENT only on a provider-confirmed send. Pure / edges mocked.
      "lib/finance/phase-b.test.ts",
      "lib/finance/invoice-pdf.test.ts",
      "lib/server/invoice-email.test.ts",
      // The sibling import into Procurement: the take-off -> one draft PO row
      // (descriptions, order, zero prices, provenance), and the PO number with its
      // lost-race retry against a faked Prisma. Named files, no database.
      "lib/api/v1/po-import.test.ts",
      "lib/imports/cadgen-boq.test.ts",
      "lib/data/api-v1-po-import.test.ts",
    ],
    environment: "node",
  },
  resolve: {
    alias: { "@": resolve(__dirname, ".") },
  },
});
