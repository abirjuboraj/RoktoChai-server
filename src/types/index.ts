export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-"
  | "O+"
  | "O-"

export type DonationStatus = "pending" | "inprogress" | "done" | "cancelled"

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

export type FundingData = {
  userId: string
  userName: string
  amount: number
  currency: string
  transactionId: string
}
