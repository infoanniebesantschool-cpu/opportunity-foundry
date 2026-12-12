import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { isOwnDonationSubmission } from "./donation-review";

describe("donation review ownership", () => {
  test("blocks the account that submitted a donation", () => {
    assert.equal(
      isOwnDonationSubmission(
        { submitted_by: "staff-1", donor_email: "donor@example.org" },
        { id: "staff-1", email: "staff@example.org" },
      ),
      true,
    );
  });

  test("blocks matching donor email for older records without a submitter id", () => {
    assert.equal(
      isOwnDonationSubmission(
        { submitted_by: null, donor_email: "Staff@Example.org " },
        { id: "staff-1", email: "staff@example.org" },
      ),
      true,
    );
  });

  test("allows reviewers to handle another donor's submission", () => {
    assert.equal(
      isOwnDonationSubmission(
        { submitted_by: "donor-2", donor_email: "donor@example.org" },
        { id: "staff-1", email: "staff@example.org" },
      ),
      false,
    );
  });
});