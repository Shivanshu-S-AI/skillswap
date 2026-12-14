import { useContext } from "react";
import { MemberContext } from "../context/member-context";

export function useMember() {
  const ctx = useContext(MemberContext);
  if (!ctx) {
    throw new Error("useMember must be used within MemberProvider");
  }
  return ctx;
}
