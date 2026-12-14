import type { OfferDetail } from "../../../shared/types";
import { getMemberPortrait } from "../../assets/registry";
import { Monogram } from "../ui";

export interface MentorIdentityProps {
  offer: OfferDetail;
}

export function MentorIdentity({ offer }: MentorIdentityProps) {
  return (
    <section className="ss-panel" aria-label="Mentor information">
      <div className="ss-mentor-identity__head">
        <Monogram
          code={offer.mentorAvatarCode}
          accentColor={offer.mentorAccentColor}
          imageSrc={getMemberPortrait(offer.mentorId)}
          size="lg"
        />
        <div>
          <h2 className="ss-mentor-identity__name">{offer.mentorName}</h2>
          <div className="ss-mentor-identity__meta mono">
            @{offer.mentorHandle} · {offer.mentorDepartment} · {offer.mentorYearLabel}
          </div>
        </div>
      </div>
      <p className="ss-mentor-identity__bio">{offer.mentorBio}</p>
    </section>
  );
}
