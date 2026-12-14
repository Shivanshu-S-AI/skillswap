import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getPlatformProxy } from "wrangler";
import type {
  ApiResponse,
  BookingResult,
  CancelBookingResult,
  CompleteSessionResult,
  MentorDeskOverview,
  OfferDetail,
  OfferSummary,
  SessionsOverview,
  SubmitRatingResult,
  WalletSummary,
  WorkspaceState,
} from "../src/shared/types";
import { app } from "../src/worker/index";

function stripSqlComments(sql: string): string {
  return sql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");
}

function splitSqlStatements(sql: string): string[] {
  return stripSqlComments(sql)
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.toUpperCase().startsWith("PRAGMA"));
}

class VisitorSession {
  cookie = "";
  private readonly db: D1Database;

  constructor(db: D1Database) {
    this.db = db;
  }

  get workspaceId(): string {
    const match = this.cookie.match(/skillswap_ws=([^;]+)/);
    return match ? match[1] : "";
  }

  async request<T>(
    path: string,
    options: { method?: string; body?: unknown } = {}
  ): Promise<{ status: number; payload: ApiResponse<T>; raw: Response }> {
    const headers = new Headers({ Accept: "application/json" });
    if (this.cookie) {
      headers.set("Cookie", this.cookie);
    }
    if (options.body !== undefined) {
      headers.set("Content-Type", "application/json");
    }

    const req = new Request(`http://skillswap.test${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    const raw = await app.fetch(req, { DB: this.db });
    const setCookie = raw.headers.get("Set-Cookie");
    if (setCookie) {
      const pair = setCookie.split(";")[0];
      if (pair.startsWith("skillswap_ws=")) {
        this.cookie = pair;
      }
    }

    const contentType = raw.headers.get("Content-Type") ?? "";
    const payload = contentType.includes("application/json")
      ? ((await raw.json()) as ApiResponse<T>)
      : ({ ok: true, data: (await raw.text()) as unknown as T } as ApiResponse<T>);

    return { status: raw.status, payload, raw };
  }

  async init(): Promise<WorkspaceState> {
    const res = await this.request<WorkspaceState>("/api/workspace");
    expect(res.status).toBe(200);
    if (!res.payload.ok) throw new Error("Workspace init failed");
    return res.payload.data;
  }

  async switchMember(memberId: string): Promise<WorkspaceState> {
    const res = await this.request<WorkspaceState>("/api/workspace/member", {
      method: "POST",
      body: { memberId },
    });
    expect(res.status).toBe(200);
    if (!res.payload.ok) throw new Error("Switch member failed");
    return res.payload.data;
  }

  async assertWalletReconciles(expectedBalance?: number): Promise<WalletSummary> {
    const res = await this.request<WalletSummary>("/api/wallet");
    expect(res.status).toBe(200);
    if (!res.payload.ok) throw new Error("Wallet fetch failed");
    const wallet = res.payload.data;
    const sum = wallet.entries.reduce((acc, e) => acc + e.amountCredits, 0);
    expect(wallet.balanceCredits).toBe(sum);
    if (expectedBalance !== undefined) {
      expect(wallet.balanceCredits).toBe(expectedBalance);
    }
    return wallet;
  }
}

describe("SkillSwap Phase 2 — Business Rules, Accounting & Concurrency", () => {
  let proxy: Awaited<ReturnType<typeof getPlatformProxy<Env>>>;
  let db: D1Database;
  let persistDir: string;

  beforeAll(async () => {
    persistDir = mkdtempSync(join(tmpdir(), "skillswap-test-d1-"));
    proxy = await getPlatformProxy<Env>({
      configPath: resolve("wrangler.jsonc"),
      persist: { path: persistDir },
    });
    db = proxy.env.DB;

    const mig1 = readFileSync(resolve("migrations/0001_init.sql"), "utf8");
    const mig2 = readFileSync(
      resolve("migrations/0002_phase2_workspaces.sql"),
      "utf8"
    );

    for (const stmt of [...splitSqlStatements(mig1), ...splitSqlStatements(mig2)]) {
      await db.prepare(stmt).run();
    }
  });

  afterAll(async () => {
    await proxy?.dispose();
    if (persistDir) {
      rmSync(persistDir, { recursive: true, force: true });
    }
  });

  it("1. Book a 3-credit session with 10 credits -> balance becomes 7 and ledger reconciles", async () => {
    const v = new VisitorSession(db);
    await v.init(); // Active: Ananya Rao (10 CR)

    // off_02 (Dev Kulkarni) costs 3 CR, sl_02_1 is open
    const book = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: "off_02", slotId: "sl_02_1" },
    });

    expect(book.status).toBe(201);
    expect(book.payload.ok).toBe(true);
    if (book.payload.ok) {
      expect(book.payload.data.walletBalance).toBe(7);
      expect(book.payload.data.booking.bookingCode).toMatch(/^BK-/);
      expect(book.payload.data.booking.status).toBe("booked");
    }

    const wallet = await v.assertWalletReconciles(7);
    expect(wallet.entries.some((e) => e.category === "booking_debit" && e.amountCredits === -3)).toBe(true);
  });

  it("2. Reject a 5-credit booking when learner only has 4 credits", async () => {
    const v = new VisitorSession(db);
    await v.init(); // Ananya: 10 CR

    // Book off_02 (3 CR) -> 7 CR, then off_08 (3 CR) -> 4 CR
    const b1 = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: "off_02", slotId: "sl_02_1" },
    });
    expect(b1.status).toBe(201);

    const b2 = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: "off_08", slotId: "sl_08_1" },
    });
    expect(b2.status).toBe(201);
    await v.assertWalletReconciles(4);

    // Attempt off_03 (5 CR) with 4 CR -> rejected
    const b3 = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: "off_03", slotId: "sl_03_2" },
    });
    expect(b3.status).toBe(409);
    expect(b3.payload.ok).toBe(false);
    if (!b3.payload.ok) {
      expect(b3.payload.error.code).toBe("INSUFFICIENT_CREDITS");
    }
    await v.assertWalletReconciles(4);
  });

  it("3. Reject booking an owned offer (self-booking)", async () => {
    const v = new VisitorSession(db);
    await v.init(); // Ananya owns off_01

    const res = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: "off_01", slotId: "sl_01_1" },
    });
    expect(res.status).toBe(409);
    expect(res.payload.ok).toBe(false);
    if (!res.payload.ok) {
      expect(res.payload.error.code).toBe("SELF_BOOKING_FORBIDDEN");
    }
  });

  it("4. Reject booking an occupied slot and a past slot", async () => {
    const v = new VisitorSession(db);
    await v.init(); // Ananya

    // Book sl_02_1 as Ananya
    const first = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: "off_02", slotId: "sl_02_1" },
    });
    expect(first.status).toBe(201);

    // Switch to Meera and attempt the exact same slot sl_02_1 -> occupied
    await v.switchMember("mem_meera");
    const occupied = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: "off_02", slotId: "sl_02_1" },
    });
    expect(occupied.status).toBe(409);
    if (!occupied.payload.ok) {
      expect(occupied.payload.error.code).toBe("SLOT_OCCUPIED");
    }

    // Insert a past slot and attempt to book -> rejected
    const pastStart = new Date(Date.now() - 3600_000).toISOString().replace(".000Z", "Z");
    const pastEnd = new Date(Date.now() - 1800_000).toISOString().replace(".000Z", "Z");
    await db
      .prepare(
        `INSERT INTO slots (workspace_id, id, offer_id, starts_at, ends_at, status)
         VALUES (?, 'sl_past_1', 'off_05', ?, ?, 'open')`
      )
      .bind(v.workspaceId, pastStart, pastEnd)
      .run();

    const pastRes = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: "off_05", slotId: "sl_past_1" },
    });
    expect(pastRes.status).toBe(409);
    if (!pastRes.payload.ok) {
      expect(pastRes.payload.error.code).toBe("SLOT_IN_PAST");
    }
  });

  it("5. Reject a fourth active booking", async () => {
    const v = new VisitorSession(db);
    await v.init(); // Ananya (10 CR)

    // Book 3 inexpensive non-overlapping slots (1 + 1 + 2 = 4 CR)
    expect(
      (await v.request("/api/bookings", { method: "POST", body: { offerId: "off_05", slotId: "sl_05_1" } })).status
    ).toBe(201);
    expect(
      (await v.request("/api/bookings", { method: "POST", body: { offerId: "off_05", slotId: "sl_05_2" } })).status
    ).toBe(201);
    expect(
      (await v.request("/api/bookings", { method: "POST", body: { offerId: "off_04", slotId: "sl_04_1" } })).status
    ).toBe(201);

    // Attempt 4th active booking -> rejected
    const fourth = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: "off_06", slotId: "sl_06_1" },
    });
    expect(fourth.status).toBe(409);
    if (!fourth.payload.ok) {
      expect(fourth.payload.error.code).toBe("MAX_ACTIVE_BOOKINGS");
    }
    await v.assertWalletReconciles(6);
  });

  it("6. Reject an overlapping booking for the same learner", async () => {
    const v = new VisitorSession(db);
    await v.init(); // Ananya

    // Create two offers owned by Dev with overlapping future slots
    await v.switchMember("mem_dev");
    const slotStartA = new Date(Date.now() + 26 * 3600_000).toISOString();
    const slotStartB = new Date(Date.now() + 26.5 * 3600_000).toISOString();

    const oA = await v.request<OfferDetail>("/api/offers", {
      method: "POST",
      body: {
        title: "Overlap Test Offer A",
        summary: "First overlapping 60m test session.",
        category: "Design",
        level: "Beginner",
        durationMinutes: 60,
        creditCost: 2,
        slots: [slotStartA],
      },
    });
    const oB = await v.request<OfferDetail>("/api/offers", {
      method: "POST",
      body: {
        title: "Overlap Test Offer B",
        summary: "Second overlapping 60m test session.",
        category: "Craft",
        level: "Beginner",
        durationMinutes: 60,
        creditCost: 2,
        slots: [slotStartB],
      },
    });
    expect(oA.status).toBe(201);
    expect(oB.status).toBe(201);
    if (!oA.payload.ok || !oB.payload.ok) throw new Error("Setup failed");

    await v.switchMember("mem_ananya");
    const first = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: oA.payload.data.id, slotId: oA.payload.data.slots[0].id },
    });
    expect(first.status).toBe(201);

    const overlap = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: oB.payload.data.id, slotId: oB.payload.data.slots[0].id },
    });
    expect(overlap.status).toBe(409);
    if (!overlap.payload.ok) {
      expect(overlap.payload.error.code).toBe("OVERLAPPING_BOOKING");
    }
  });

  it("7 & 8. Cancel >= 2h before (5h) -> 100% refund & slot release; Cancel < 2h before (1h, 3 CR) -> floor(3/2) = 1 CR refund", async () => {
    const v = new VisitorSession(db);
    await v.init();

    // Create a 3-CR offer as Dev with a 5h-ahead slot and a 1h-ahead slot
    await v.switchMember("mem_dev");
    const in5Hours = new Date(Date.now() + 5 * 3600_000).toISOString();
    const in1Hour = new Date(Date.now() + 1 * 3600_000).toISOString();

    const created = await v.request<OfferDetail>("/api/offers", {
      method: "POST",
      body: {
        title: "Cancellation Policy Clinic",
        summary: "Testing exact 2-hour full and 50-percent refund thresholds.",
        category: "Design",
        level: "Intermediate",
        durationMinutes: 60,
        creditCost: 3,
        slots: [in5Hours, in1Hour],
      },
    });
    expect(created.status).toBe(201);
    if (!created.payload.ok) throw new Error("Offer create failed");

    const offerId = created.payload.data.id;
    const slot1h = created.payload.data.slots[0]; // sorted ASC
    const slot5h = created.payload.data.slots[1];

    // Switch to Ananya (10 CR)
    await v.switchMember("mem_ananya");

    // Scenario 7: Book 5h slot (10 -> 7 CR), then cancel -> full +3 CR refund -> 10 CR
    const bk5 = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId, slotId: slot5h.id },
    });
    expect(bk5.status).toBe(201);
    if (!bk5.payload.ok) throw new Error("Book 5h failed");

    const cancel5 = await v.request<CancelBookingResult>(
      `/api/bookings/${bk5.payload.data.booking.id}/cancel`,
      { method: "POST" }
    );
    expect(cancel5.status).toBe(200);
    if (cancel5.payload.ok) {
      expect(cancel5.payload.data.refundCredits).toBe(3);
      expect(cancel5.payload.data.refundPolicy).toBe("full");
      expect(cancel5.payload.data.walletBalance).toBe(10);
    }
    await v.assertWalletReconciles(10);

    // Verify released slot can be re-booked by another learner (Meera)
    await v.switchMember("mem_meera");
    const rebook = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId, slotId: slot5h.id },
    });
    expect(rebook.status).toBe(201);

    // Scenario 8: Switch back to Ananya (10 CR), book 1h 3-CR slot (10 -> 7), cancel -> +1 CR -> 8 CR
    await v.switchMember("mem_ananya");
    const bk1 = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId, slotId: slot1h.id },
    });
    expect(bk1.status).toBe(201);
    if (!bk1.payload.ok) throw new Error("Book 1h failed");

    const cancel1 = await v.request<CancelBookingResult>(
      `/api/bookings/${bk1.payload.data.booking.id}/cancel`,
      { method: "POST" }
    );
    expect(cancel1.status).toBe(200);
    if (cancel1.payload.ok) {
      expect(cancel1.payload.data.refundCredits).toBe(1);
      expect(cancel1.payload.data.refundPolicy).toBe("half");
      expect(cancel1.payload.data.walletBalance).toBe(8);
    }
    await v.assertWalletReconciles(8);
  });

  it("9, 10, 11, 12, 13 & 14. Completion before/after start, double-complete rejection, cancel completed rejection, rating once & duplicate rejection", async () => {
    const v = new VisitorSession(db);
    await v.init(); // Ananya (10 CR)

    // Book Dev's off_02 (3 CR, sl_02_1)
    const bk = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: "off_02", slotId: "sl_02_1" },
    });
    expect(bk.status).toBe(201);
    if (!bk.payload.ok) throw new Error("Book failed");
    const bookingId = bk.payload.data.booking.id;

    // Rating before completion must be rejected
    const earlyRate = await v.request(`/api/bookings/${bookingId}/rating`, {
      method: "POST",
      body: { score: 5, comment: "Too early" },
    });
    expect(earlyRate.status).toBe(409);

    // Switch to Mentor (Dev Kulkarni, 10 CR)
    await v.switchMember("mem_dev");

    // Scenario 10: Attempt to complete BEFORE start time -> rejected
    const earlyComplete = await v.request<CompleteSessionResult>(
      `/api/bookings/${bookingId}/complete`,
      { method: "POST" }
    );
    expect(earlyComplete.status).toBe(409);
    if (!earlyComplete.payload.ok) {
      expect(earlyComplete.payload.error.code).toBe("SESSION_NOT_STARTED");
    }
    await v.assertWalletReconciles(10);

    // Advance slot's start time into the past (simulating server time passing session start)
    const pastStart = new Date(Date.now() - 20 * 60_000).toISOString().replace(".000Z", "Z");
    const pastEnd = new Date(Date.now() + 40 * 60_000).toISOString().replace(".000Z", "Z");
    await db
      .prepare(
        "UPDATE slots SET starts_at = ?, ends_at = ? WHERE workspace_id = ? AND id = 'sl_02_1'"
      )
      .bind(pastStart, pastEnd, v.workspaceId)
      .run();

    // Scenario 11: Complete valid session -> mentor earns +3 CR (10 -> 13 CR)
    const done = await v.request<CompleteSessionResult>(
      `/api/bookings/${bookingId}/complete`,
      { method: "POST" }
    );
    expect(done.status).toBe(200);
    if (done.payload.ok) {
      expect(done.payload.data.earnedCredits).toBe(3);
      expect(done.payload.data.walletBalance).toBe(13);
    }
    await v.assertWalletReconciles(13);

    // Scenario 12: Attempt to complete same session twice -> rejected, balance remains 13
    const dupComplete = await v.request<CompleteSessionResult>(
      `/api/bookings/${bookingId}/complete`,
      { method: "POST" }
    );
    expect(dupComplete.status).toBe(409);
    if (!dupComplete.payload.ok) {
      expect(dupComplete.payload.error.code).toBe("BOOKING_ALREADY_COMPLETED");
    }
    await v.assertWalletReconciles(13);

    // Switch back to Learner (Ananya, 7 CR)
    await v.switchMember("mem_ananya");

    // Scenario 9: Attempt to cancel a Completed session -> rejected
    const cancelCompleted = await v.request<CancelBookingResult>(
      `/api/bookings/${bookingId}/cancel`,
      { method: "POST" }
    );
    expect(cancelCompleted.status).toBe(409);
    if (!cancelCompleted.payload.ok) {
      expect(cancelCompleted.payload.error.code).toBe("BOOKING_COMPLETED");
    }

    // Scenario 13: Rate completed session once -> accepted & updates offer average
    // off_02 initially had two 5-star ratings (avg 5.0). Adding a 2-star rating -> (5+5+2)/3 = 4.0
    const rate1 = await v.request<SubmitRatingResult>(
      `/api/bookings/${bookingId}/rating`,
      { method: "POST", body: { score: 2, comment: "Solid grid drills." } }
    );
    expect(rate1.status).toBe(201);
    if (rate1.payload.ok) {
      expect(rate1.payload.data.offerRatingCount).toBe(3);
      expect(rate1.payload.data.offerAverageRating).toBe(4);
    }

    // Verify updated rating appears in Marketplace
    const mkt = await v.request<OfferSummary[]>("/api/offers?q=Swiss");
    expect(mkt.status).toBe(200);
    if (mkt.payload.ok) {
      expect(mkt.payload.data[0]?.averageRating).toBe(4);
      expect(mkt.payload.data[0]?.ratingCount).toBe(3);
    }

    // Scenario 14: Attempt to rate same session again -> rejected
    const rate2 = await v.request<SubmitRatingResult>(
      `/api/bookings/${bookingId}/rating`,
      { method: "POST", body: { score: 5, comment: "Duplicate rating" } }
    );
    expect(rate2.status).toBe(409);
    if (!rate2.payload.ok) {
      expect(rate2.payload.error.code).toBe("ALREADY_RATED");
    }
  });

  it("15. Reject invalid offers (no slots, invalid cost/duration/past slot) and persist valid offer", async () => {
    const v = new VisitorSession(db);
    await v.init();

    // No slots -> rejected
    const noSlots = await v.request("/api/offers", {
      method: "POST",
      body: {
        title: "Graph Theory Review",
        summary: "Shortest paths and spanning trees.",
        category: "Systems",
        level: "Intermediate",
        durationMinutes: 60,
        creditCost: 3,
        slots: [],
      },
    });
    expect(noSlots.status).toBe(400);

    // Invalid credit cost (6) -> rejected
    const badCost = await v.request("/api/offers", {
      method: "POST",
      body: {
        title: "Graph Theory Review",
        summary: "Shortest paths and spanning trees.",
        category: "Systems",
        level: "Intermediate",
        durationMinutes: 60,
        creditCost: 6,
        slots: [new Date(Date.now() + 24 * 3600_000).toISOString()],
      },
    });
    expect(badCost.status).toBe(400);

    // Past slot -> rejected
    const pastSlot = await v.request("/api/offers", {
      method: "POST",
      body: {
        title: "Graph Theory Review",
        summary: "Shortest paths and spanning trees.",
        category: "Systems",
        level: "Intermediate",
        durationMinutes: 60,
        creditCost: 3,
        slots: [new Date(Date.now() - 3600_000).toISOString()],
      },
    });
    expect(pastSlot.status).toBe(400);

    // Valid offer -> 201 persisted in D1
    const futureSlot = new Date(Date.now() + 48 * 3600_000).toISOString();
    const valid = await v.request<OfferDetail>("/api/offers", {
      method: "POST",
      body: {
        title: "Graph Theory Review",
        summary: "Shortest paths and spanning trees.",
        category: "Systems",
        level: "Intermediate",
        durationMinutes: 60,
        creditCost: 3,
        slots: [futureSlot],
      },
    });
    expect(valid.status).toBe(201);
    if (valid.payload.ok) {
      expect(valid.payload.data.openSlotCount).toBe(1);
    }
  });

  it("16, 17 & 18. Refresh persistence, member isolation/authorization, visitor workspace isolation, CSV export, and clean workspace reset", async () => {
    const visitorA = new VisitorSession(db);
    const visitorB = new VisitorSession(db);
    await visitorA.init();
    await visitorB.init();
    expect(visitorA.workspaceId).not.toBe(visitorB.workspaceId);

    // Visitor A switches to Kabir and books off_02 (3 CR -> 7 CR)
    await visitorA.switchMember("mem_kabir");
    const bkA = await visitorA.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: "off_02", slotId: "sl_02_1" },
    });
    expect(bkA.status).toBe(201);

    // Refresh simulation: re-fetch workspace with Visitor A's cookie -> still Kabir with 7 CR
    const refreshed = await visitorA.init();
    expect(refreshed.activeMember.id).toBe("mem_kabir");
    expect(refreshed.activeMember.creditBalance).toBe(7);

    // Authorization check: Kabir cannot read Ananya's private wallet without switching
    const forbidden = await visitorA.request("/api/members/mem_ananya/wallet");
    expect(forbidden.status).toBe(403);

    // Visitor B is completely unaffected: sl_02_1 is still open and Kabir still has 10 CR
    await visitorB.switchMember("mem_kabir");
    await visitorB.assertWalletReconciles(10);
    const offerB = await visitorB.request<OfferDetail>("/api/offers/off_02");
    expect(offerB.status).toBe(200);
    if (offerB.payload.ok) {
      expect(offerB.payload.data.openSlotCount).toBe(3);
    }

    // CSV Export check on Visitor A
    const csvRes = await visitorA.request<string>("/api/wallet/export.csv");
    expect(csvRes.status).toBe(200);
    expect(csvRes.raw.headers.get("Content-Type")).toContain("text/csv");
    if (csvRes.payload.ok) {
      expect(csvRes.payload.data).toContain("initial_grant");
      expect(csvRes.payload.data).toContain("booking_debit");
    }

    // Reset Visitor A's workspace -> restores 5 members (10 CR each), 14 offers, 0 bookings
    const resetRes = await visitorA.request<WorkspaceState>("/api/workspace/reset", {
      method: "POST",
    });
    expect(resetRes.status).toBe(200);
    if (resetRes.payload.ok) {
      expect(resetRes.payload.data.activeMember.id).toBe("mem_ananya");
      expect(resetRes.payload.data.members.every((m) => m.creditBalance === 10)).toBe(true);
    }
    const sessionsAfterReset = await visitorA.request<SessionsOverview>("/api/sessions");
    if (sessionsAfterReset.payload.ok) {
      expect(sessionsAfterReset.payload.data.counts).toEqual({
        booked: 0,
        completed: 0,
        cancelled: 0,
      });
    }
    const mentorAfterReset = await visitorA.request<MentorDeskOverview>("/api/mentor");
    if (mentorAfterReset.payload.ok) {
      expect(mentorAfterReset.payload.data.incomingBookings).toHaveLength(0);
    }
  });

  it("Concurrency: simultaneous booking, cancellation, completion, and rating requests produce zero duplicates", async () => {
    const v = new VisitorSession(db);
    await v.init(); // Ananya (10 CR)

    // 1. 5 simultaneous bookings for the exact same slot (sl_02_1, 3 CR)
    const bookingRace = await Promise.all(
      Array.from({ length: 5 }, () =>
        v.request<BookingResult>("/api/bookings", {
          method: "POST",
          body: { offerId: "off_02", slotId: "sl_02_1" },
        })
      )
    );
    const bookedOk = bookingRace.filter((r) => r.status === 201);
    const bookedRejected = bookingRace.filter((r) => r.status === 409);
    expect(bookedOk).toHaveLength(1);
    expect(bookedRejected).toHaveLength(4);
    await v.assertWalletReconciles(7);

    const firstBookingId = bookedOk[0].payload.ok
      ? bookedOk[0].payload.data.booking.id
      : "";

    // 2. 5 simultaneous cancellations of that booking -> exactly 1 succeeds, 1 refund entry
    const cancelRace = await Promise.all(
      Array.from({ length: 5 }, () =>
        v.request<CancelBookingResult>(
          `/api/bookings/${firstBookingId}/cancel`,
          { method: "POST" }
        )
      )
    );
    expect(cancelRace.filter((r) => r.status === 200)).toHaveLength(1);
    expect(cancelRace.filter((r) => r.status === 409)).toHaveLength(4);
    await v.assertWalletReconciles(10);

    // 3. Re-book released slot sl_02_1, advance start into past, fire 5 simultaneous completions as Dev
    const rebook = await v.request<BookingResult>("/api/bookings", {
      method: "POST",
      body: { offerId: "off_02", slotId: "sl_02_1" },
    });
    expect(rebook.status).toBe(201);
    if (!rebook.payload.ok) throw new Error("Rebook failed");
    const secondBookingId = rebook.payload.data.booking.id;

    const pastStart = new Date(Date.now() - 15 * 60_000).toISOString().replace(".000Z", "Z");
    const pastEnd = new Date(Date.now() + 45 * 60_000).toISOString().replace(".000Z", "Z");
    await db
      .prepare(
        "UPDATE slots SET starts_at = ?, ends_at = ? WHERE workspace_id = ? AND id = 'sl_02_1'"
      )
      .bind(pastStart, pastEnd, v.workspaceId)
      .run();

    await v.switchMember("mem_dev");
    const completeRace = await Promise.all(
      Array.from({ length: 5 }, () =>
        v.request<CompleteSessionResult>(
          `/api/bookings/${secondBookingId}/complete`,
          { method: "POST" }
        )
      )
    );
    expect(completeRace.filter((r) => r.status === 200)).toHaveLength(1);
    expect(completeRace.filter((r) => r.status === 409)).toHaveLength(4);
    await v.assertWalletReconciles(13);

    // 4. Switch back to Ananya and fire 5 simultaneous rating submissions -> exactly 1 succeeds
    await v.switchMember("mem_ananya");
    const ratingRace = await Promise.all(
      Array.from({ length: 5 }, () =>
        v.request<SubmitRatingResult>(
          `/api/bookings/${secondBookingId}/rating`,
          { method: "POST", body: { score: 5, comment: "Race test rating" } }
        )
      )
    );
    expect(ratingRace.filter((r) => r.status === 201)).toHaveLength(1);
    expect(ratingRace.filter((r) => r.status === 409)).toHaveLength(4);

    // Verify DB has exactly 1 rating row for secondBookingId
    const ratCnt = await db
      .prepare("SELECT COUNT(*) AS cnt FROM ratings WHERE workspace_id = ? AND booking_id = ?")
      .bind(v.workspaceId, secondBookingId)
      .first<{ cnt: number }>();
    expect(Number(ratCnt?.cnt)).toBe(1);
  });
});
