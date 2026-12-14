import { createContext } from "react";
import type { MemberSummary } from "../../shared/types";

export interface MemberContextValue {
  workspaceId: string | null;
  members: MemberSummary[];
  activeMember: MemberSummary | null;
  selectedMemberId: string | null;
  workspaceVersion: number;
  isLoading: boolean;
  isSwitching: boolean;
  isResetting: boolean;
  error: string | null;
  selectMember: (memberId: string) => Promise<MemberSummary | null>;
  refreshWorkspace: () => Promise<void>;
  resetDemo: () => Promise<void>;
}

export const MemberContext = createContext<MemberContextValue | null>(null);
