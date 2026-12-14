import { useState } from "react";
import { ArrowRight, Check, Coins, RotateCcw } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { getMemberPortrait } from "../assets/registry";
import { ClayTiltCard } from "../components/motion";
import { Badge, Button, Dialog, LoadingState, Monogram } from "../components/ui";
import { useMember } from "../hooks/useMember";
import { useToast } from "../hooks/useToast";

export function MemberSelectionPage() {
  const {
    members,
    activeMember,
    selectMember,
    resetDemo,
    isLoading,
    isSwitching,
    isResetting,
    error,
  } = useMember();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const handleChoose = async (memberId: string, name: string) => {
    try {
      await selectMember(memberId);
      pushToast(`Selected ${name}`, "success");
      navigate("/app/marketplace");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Switch failed");
    }
  };

  const handleConfirmReset = async () => {
    try {
      await resetDemo();
      setResetDialogOpen(false);
      pushToast("Demo workspace restored", "success");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Reset failed");
    }
  };

  return (
    <div className="ss-app-shell">
      <header className="ss-header">
        <div className="ss-container ss-header__inner">
          <Link to="/" className="ss-brand">
            <span className="ss-brand__mark" aria-hidden="true">
              SS
            </span>
            <span>SkillSwap</span>
          </Link>

          <Link to="/app/marketplace" className="ss-btn ss-btn--secondary ss-btn--sm">
            <span>Explore</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main className="ss-app-main">
        <div className="ss-container">
          <div className="ss-page-head">
            <h1 className="ss-page-head__title">Choose Character</h1>
            <div className="ss-page-head__meta">
              <Badge tone="neutral">Isolated Sandbox</Badge>
              <Button
                variant="secondary"
                size="sm"
                disabled={isResetting}
                onClick={() => setResetDialogOpen(true)}
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Reset Demo</span>
              </Button>
            </div>
          </div>

          {isLoading ? (
            <LoadingState rows={4} label="Loading demo members" />
          ) : error ? (
            <div className="ss-panel" role="alert">
              {error}
            </div>
          ) : (
            <div className="ss-member-grid">
              {members.map((member) => {
                const isActive = activeMember?.id === member.id;
                return (
                  <ClayTiltCard
                    key={member.id}
                    cursorMode="character"
                    className={`ss-member-card ${isActive ? "ss-member-card--active" : ""}`.trim()}
                  >
                    <div className="ss-member-card__body">
                      <div className="ss-member-card__top">
                        <span data-clay-depth>
                          <Monogram
                            code={member.avatarCode}
                            accentColor={member.accentColor}
                            imageSrc={getMemberPortrait(member.id)}
                            size="lg"
                          />
                        </span>
                        <Badge tone={isActive ? "burgundy" : "forest"}>
                          <Coins size={12} aria-hidden="true" />
                          <span className="tabular-nums">{member.creditBalance} CR</span>
                        </Badge>
                      </div>

                      <div>
                        <h2 className="ss-member-card__name">{member.name}</h2>
                        <div className="ss-member-card__meta mono">
                          @{member.handle} · {member.department} · {member.yearLabel}
                        </div>
                      </div>

                      <p className="ss-member-card__bio">{member.bio}</p>
                    </div>

                    <div className="ss-member-card__footer">
                      <span className="ss-member-card__count mono">
                        {member.offerCount} {member.offerCount === 1 ? "OFFER" : "OFFERS"}
                      </span>

                      <Button
                        variant={isActive ? "secondary" : "primary"}
                        size="sm"
                        disabled={isSwitching || isResetting}
                        onClick={() => void handleChoose(member.id, member.name)}
                      >
                        {isActive ? (
                          <>
                            <Check size={14} aria-hidden="true" />
                            <span>Continue</span>
                          </>
                        ) : (
                          <>
                            <span>Select</span>
                            <ArrowRight size={14} aria-hidden="true" />
                          </>
                        )}
                      </Button>
                    </div>
                  </ClayTiltCard>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Dialog
        open={resetDialogOpen}
        title="Reset Demo Workspace"
        onClose={() => !isResetting && setResetDialogOpen(false)}
      >
        <div className="ss-dialog-stack">
          <p className="ss-dialog-note">
            Restore all 5 demo members to 10 credits, initial 14 offers, 39 slots, and empty booking history?
          </p>
          <div className="ss-dialog-actions">
            <Button
              variant="secondary"
              size="sm"
              disabled={isResetting}
              onClick={() => setResetDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={isResetting}
              onClick={() => void handleConfirmReset()}
            >
              {isResetting ? "Resetting…" : "Confirm Reset"}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
