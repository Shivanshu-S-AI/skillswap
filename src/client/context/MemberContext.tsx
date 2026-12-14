import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { MemberSummary } from "../../shared/types";
import { api } from "../api/client";
import { MemberContext, type MemberContextValue } from "./member-context";

const STORAGE_KEY = "skillswap.selectedMemberId";

function writeStoredMemberId(memberId: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, memberId);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function MemberProvider({ children }: { children: ReactNode }) {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [activeMember, setActiveMember] = useState<MemberSummary | null>(null);
  const [workspaceVersion, setWorkspaceVersion] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSwitching, setIsSwitching] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyWorkspace = useCallback(
    (
      state: {
        workspaceId: string;
        activeMember: MemberSummary;
        members: MemberSummary[];
      },
      bumpVersion = false
    ) => {
      setWorkspaceId(state.workspaceId);
      setMembers(state.members);
      setActiveMember(state.activeMember);
      writeStoredMemberId(state.activeMember.id);
      if (bumpVersion) {
        setWorkspaceVersion((v) => v + 1);
      }
    },
    []
  );

  const loadWorkspace = useCallback(
    async (signal?: AbortSignal) => {
      setError(null);
      try {
        const state = await api.getWorkspace(signal);
        applyWorkspace(state, false);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load workspace");
      } finally {
        setIsLoading(false);
      }
    },
    [applyWorkspace]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadWorkspace(controller.signal);
    return () => controller.abort();
  }, [loadWorkspace]);

  const selectMember = useCallback(
    async (memberId: string) => {
      setIsSwitching(true);
      setError(null);
      try {
        const state = await api.switchMember(memberId);
        applyWorkspace(state, true);
        return state.activeMember;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to switch member");
        throw err;
      } finally {
        setIsSwitching(false);
      }
    },
    [applyWorkspace]
  );

  const resetDemo = useCallback(async () => {
    setIsResetting(true);
    setError(null);
    try {
      const state = await api.resetWorkspace();
      applyWorkspace(state, true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset demo");
      throw err;
    } finally {
      setIsResetting(false);
    }
  }, [applyWorkspace]);

  const refreshWorkspace = useCallback(async () => {
    const state = await api.getWorkspace();
    applyWorkspace(state, false);
  }, [applyWorkspace]);

  const value = useMemo<MemberContextValue>(
    () => ({
      workspaceId,
      members,
      activeMember,
      selectedMemberId: activeMember?.id ?? null,
      workspaceVersion,
      isLoading,
      isSwitching,
      isResetting,
      error,
      selectMember,
      refreshWorkspace,
      resetDemo,
    }),
    [
      workspaceId,
      members,
      activeMember,
      workspaceVersion,
      isLoading,
      isSwitching,
      isResetting,
      error,
      selectMember,
      refreshWorkspace,
      resetDemo,
    ]
  );

  return <MemberContext.Provider value={value}>{children}</MemberContext.Provider>;
}
