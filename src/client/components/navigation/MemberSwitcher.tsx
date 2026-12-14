import { useState } from "react";
import { ArrowRightLeft, Check, Coins, RotateCcw, Users } from "lucide-react";
import { Link } from "react-router";
import { getMemberPortrait } from "../../assets/registry";
import { useMember } from "../../hooks/useMember";
import { useToast } from "../../hooks/useToast";
import { Badge, Button, Drawer, Monogram } from "../ui";

export function MemberSwitcher() {
  const {
    members,
    activeMember,
    selectMember,
    resetDemo,
    isLoading,
    isSwitching,
    isResetting,
  } = useMember();
  const { pushToast } = useToast();
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSelect = async (memberId: string, name: string) => {
    try {
      await selectMember(memberId);
      setOpen(false);
      setConfirmReset(false);
      pushToast(`Active member: ${name}`, "success");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Switch failed");
    }
  };

  const handleReset = async () => {
    try {
      await resetDemo();
      setConfirmReset(false);
      setOpen(false);
      pushToast("Demo workspace restored", "success");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Reset failed");
    }
  };

  return (
    <>
      <div className="ss-header__actions">
        {activeMember && (
          <Link
            to="/app/wallet"
            className="ss-credit-pill tabular-nums"
            aria-label={`Credit balance: ${activeMember.creditBalance} credits`}
          >
            <Coins size={14} aria-hidden="true" />
            <span>{activeMember.creditBalance} CR</span>
          </Link>
        )}

        <button
          type="button"
          className="ss-member-chip"
          onClick={() => setOpen(true)}
          aria-label="Switch demo member"
          aria-expanded={open}
        >
          {activeMember ? (
            <>
              <Monogram
                code={activeMember.avatarCode}
                accentColor={activeMember.accentColor}
                imageSrc={getMemberPortrait(activeMember.id)}
                size="sm"
              />
              <span className="ss-member-chip__name">{activeMember.name}</span>
            </>
          ) : (
            <span className="ss-member-chip__name">
              {isLoading ? "Loading…" : "Select Member"}
            </span>
          )}
          <ArrowRightLeft size={14} aria-hidden="true" />
        </button>
      </div>

      <Drawer
        open={open}
        title="Character Passport"
        onClose={() => {
          setOpen(false);
          setConfirmReset(false);
        }}
      >
        <div className="ss-passport-stack">
          {members.map((member) => {
            const isActive = activeMember?.id === member.id;
            return (
              <button
                key={member.id}
                type="button"
                disabled={isSwitching || isResetting}
                className={`ss-passport-card ${isActive ? "ss-passport-card--active" : ""}`.trim()}
                onClick={() => void handleSelect(member.id, member.name)}
              >
                <div className="ss-passport-card__identity">
                  <Monogram
                    code={member.avatarCode}
                    accentColor={member.accentColor}
                    imageSrc={getMemberPortrait(member.id)}
                  />
                  <div>
                    <div className="ss-passport-card__name">{member.name}</div>
                    <div className="ss-passport-card__meta">
                      {member.department} · {member.yearLabel}
                    </div>
                  </div>
                </div>

                <div className="ss-passport-card__right">
                  <Badge tone={isActive ? "burgundy" : "neutral"}>
                    {member.creditBalance} CR
                  </Badge>
                  {isActive && (
                    <span className="ss-passport-card__check" aria-hidden="true">
                      <Check size={16} strokeWidth={2.4} />
                    </span>
                  )}
                </div>
              </button>
            );
          })}

          <div className="ss-passport-footer">
            <Link
              to="/select-member"
              className="ss-btn ss-btn--secondary ss-passport-full-btn"
              onClick={() => setOpen(false)}
            >
              <Users size={15} aria-hidden="true" />
              <span>Member Directory</span>
            </Link>

            {!confirmReset ? (
              <Button
                variant="ghost"
                className="ss-passport-full-btn"
                disabled={isResetting}
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Reset Demo Workspace</span>
              </Button>
            ) : (
              <div className="ss-reset-confirm" role="alert">
                <div className="ss-reset-confirm__text">
                  Restore 10 CR, initial offers, slots, and empty bookings?
                </div>
                <div className="ss-reset-confirm__actions">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={isResetting}
                    onClick={() => void handleReset()}
                  >
                    {isResetting ? "Resetting…" : "Confirm Reset"}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={isResetting}
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Drawer>
    </>
  );
}
