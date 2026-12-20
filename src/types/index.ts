export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-"
  | "O+"
  | "O-"

export type DonationStatus = "pending" | "inProgress" | "done" | "cancelled"

export type UserRole = "admin" | "donor" | "volunteer"
export type UserStatus = "active" | "blocked"

export type CreateDonationRequestData = {
  requesterId: string
  requesterName: string
  requesterEmail: string
  recipientName: string
  recipientDistrict: string
  recipientUpazila: string
  hospitalName: string
  fullAddressLine: string
  bloodGroup: BloodGroup
  donationDate: string
  donationTime: string
  requestMessage: string
}

export type DonationRequestUpdate = Partial<
  Pick<
    CreateDonationRequestData,
    | "recipientName"
    | "recipientDistrict"
    | "recipientUpazila"
    | "hospitalName"
    | "fullAddressLine"
    | "bloodGroup"
    | "donationDate"
    | "donationTime"
    | "requestMessage"
  >
>

export type FundingPaymentStatus = "pending" | "paid"

// A funding record in the dedicated `fundings` collection. Identity comes from
// the verified JWT; Stripe ids are stored only after checkout verification.
export type FundingData = {
  userId: string
  userName: string
  userEmail: string
  amount: number
  currency: string
  stripeSessionId: string
  transactionId: string
  paymentStatus: FundingPaymentStatus
  paidAt: Date | null
}
