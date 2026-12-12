export type DonationReviewActor = {
  id: string;
  email: string | null;
};

export function isOwnDonationSubmission(
  donation: { submitted_by: string | null; donor_email: string },
  actor: DonationReviewActor | null,
): boolean {
  if (!actor) return false;

  const submittedByActor = donation.submitted_by !== null && donation.submitted_by === actor.id;
  const emailMatchesActor =
    actor.email !== null && donation.donor_email.trim().toLowerCase() === actor.email.trim().toLowerCase();

  return submittedByActor || emailMatchesActor;
}