import type {
  CreateBookingInput,
  CreateOfferInput,
  OfferCategory,
  OfferLevel,
  OfferSort,
  SessionStatusType,
  SubmitRatingInput,
  WalletEntryCategory,
} from "../../shared/schemas";
import type {
  ApiResponse,
  BookingResult,
  CancelBookingResult,
  CompleteSessionResult,
  MemberSummary,
  MentorDeskOverview,
  OfferDetail,
  OfferSummary,
  SessionsOverview,
  SlotItem,
  SubmitRatingResult,
  WalletSummary,
  WorkspaceState,
} from "../../shared/types";

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
  }
}

async function requestJson<T>(
  url: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    signal?: AbortSignal;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    credentials: "same-origin",
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  const payload = (await response.json()) as ApiResponse<T>;
  if (!response.ok || !payload.ok) {
    const code = !payload.ok ? payload.error.code : "HTTP_ERROR";
    const message = !payload.ok ? payload.error.message : "Request failed";
    throw new ApiClientError(message, code, response.status);
  }

  return payload.data;
}

export const api = {
  getWorkspace(signal?: AbortSignal) {
    return requestJson<WorkspaceState>("/api/workspace", { signal });
  },

  switchMember(memberId: string) {
    return requestJson<WorkspaceState>("/api/workspace/member", {
      method: "POST",
      body: { memberId },
    });
  },

  resetWorkspace() {
    return requestJson<WorkspaceState>("/api/workspace/reset", {
      method: "POST",
    });
  },

  listMembers(signal?: AbortSignal) {
    return requestJson<MemberSummary[]>("/api/members", { signal });
  },

  listOffers(
    params: {
      q?: string;
      category?: OfferCategory | "all";
      level?: OfferLevel | "all";
      sort?: OfferSort;
      featured?: boolean;
      mentorId?: string;
    } = {},
    signal?: AbortSignal
  ) {
    const search = new URLSearchParams();
    if (params.q && params.q.trim()) search.set("q", params.q.trim());
    if (params.category && params.category !== "all") search.set("category", params.category);
    if (params.level && params.level !== "all") search.set("level", params.level);
    if (params.sort) search.set("sort", params.sort);
    if (params.featured !== undefined) search.set("featured", String(params.featured));
    if (params.mentorId) search.set("mentorId", params.mentorId);

    const qs = search.toString();
    return requestJson<OfferSummary[]>(qs ? `/api/offers?${qs}` : "/api/offers", {
      signal,
    });
  },

  listRecommendedOffers(signal?: AbortSignal) {
    return requestJson<OfferSummary[]>("/api/offers/recommended", { signal });
  },

  getOffer(id: string, signal?: AbortSignal) {
    return requestJson<OfferDetail>(`/api/offers/${encodeURIComponent(id)}`, {
      signal,
    });
  },

  listOfferSlots(id: string, signal?: AbortSignal) {
    return requestJson<SlotItem[]>(`/api/offers/${encodeURIComponent(id)}/slots`, {
      signal,
    });
  },

  createOffer(input: CreateOfferInput) {
    return requestJson<OfferDetail>("/api/offers", {
      method: "POST",
      body: input,
    });
  },

  getWallet(category?: WalletEntryCategory | "all", signal?: AbortSignal) {
    const qs =
      category && category !== "all"
        ? `?category=${encodeURIComponent(category)}`
        : "";
    return requestJson<WalletSummary>(`/api/wallet${qs}`, { signal });
  },

  getSessions(status?: SessionStatusType | "all", signal?: AbortSignal) {
    const qs =
      status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
    return requestJson<SessionsOverview>(`/api/sessions${qs}`, { signal });
  },

  getMentorDesk(signal?: AbortSignal) {
    return requestJson<MentorDeskOverview>("/api/mentor", { signal });
  },

  createBooking(input: CreateBookingInput) {
    return requestJson<BookingResult>("/api/bookings", {
      method: "POST",
      body: input,
    });
  },

  cancelBooking(bookingId: string) {
    return requestJson<CancelBookingResult>(
      `/api/bookings/${encodeURIComponent(bookingId)}/cancel`,
      { method: "POST" }
    );
  },

  completeBooking(bookingId: string) {
    return requestJson<CompleteSessionResult>(
      `/api/bookings/${encodeURIComponent(bookingId)}/complete`,
      { method: "POST" }
    );
  },

  submitRating(bookingId: string, input: SubmitRatingInput) {
    return requestJson<SubmitRatingResult>(
      `/api/bookings/${encodeURIComponent(bookingId)}/rating`,
      { method: "POST", body: input }
    );
  },
};
