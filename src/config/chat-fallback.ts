// Built-in answers used when the Gemini service is unavailable. They keep the
// user moving with real RoktoChai guidance instead of a raw service error.

type FallbackRule = {
  matches: RegExp
  reply: string
}

const FALLBACK_RULES: FallbackRule[] = [
  {
    matches: /\b(faqs?|frequently\s+asked\s+questions?|help\s+center)\b/i,
    reply:
      "You can find the FAQs by clicking the **FAQs** link in the footer of any page, under Explore. It answers common questions about registration, donating, donation requests, donor search, funding and roles. For anything else, use the **Contact Us** form on the home page or ask me here.",
  },
  {
    matches: /\b(fund|funds|funding|money|payment|stripe|contribute|give.*fund|give.*money)\b/i,
    reply:
      "To give funds on RoktoChai, log in, click **Funding** in the navbar, then click **Give Fund**. Enter an amount in BDT (৳) and complete the payment through Stripe Checkout. You'll land on the success page after payment. Any signed-in user can give funds — even a blocked account.",
  },
  {
    matches: /\b(register|registration|sign\s*-?\s*up|signup|create\s+account|join)\b/i,
    reply:
      "Click the **Register** button in the navbar, or **Join as a donor** on the home page. Enter your name, email, avatar, blood group, district, upazila, password and confirm password. New accounts get the donor role and active status automatically.",
  },
  {
    matches: /\b(search|find|looking\s+for|donor|donors)\b/i,
    reply:
      "Click **Search Donors** in the home banner, choose a blood group, district and upazila, then click **Search**. Donor results appear below the form — no donor data is shown before you search.",
  },
  {
    matches: /\b(request|requests|create\s+request|blood\s+request|donation\s+request)\b/i,
    reply:
      "Click **Donation Requests** in the navbar to browse pending requests and click **View** for details. To post one, open the dashboard sidebar and click **Create Donation Request**, then fill the recipient's name, district, upazila, hospital, full address, blood group, date, time and message.",
  },
  {
    matches: /\b(eligib\w*|qualif\w*|who\s+can\s+donate)\b/i,
    reply:
      "In general, healthy adults (usually 18–65) above a minimum weight can donate, subject to screening at the donation centre. The centre makes the final decision after checking your health and haemoglobin. Consult a healthcare professional for personal medical advice.",
  },
  {
    matches: /\b(prepar\w*|before\s+donating|before\s+donation)\b/i,
    reply:
      "Before donating: sleep well, eat a healthy meal, drink plenty of water, avoid alcohol and heavy or fatty food for about 24 hours, and bring a photo ID with a list of any medicines. Don't donate on an empty stomach.",
  },
  {
    matches: /\b(aftercare|after\s+donating|after\s+donation|care\s+after)\b/i,
    reply:
      "After donating: rest for 10–15 minutes, drink extra fluids, eat a snack, keep the bandage on for a few hours, and avoid strenuous activity and alcohol for the rest of the day. Contact the donation centre if you feel unwell.",
  },
  {
    matches: /\b(process|during\s+donation|how\s+does\s+donation\s+work)\b/i,
    reply:
      "The donation process is: registration and a short health questionnaire, a haemoglobin/health check, the blood draw (usually 8–12 minutes, about 450–500 ml), then rest and refreshments.",
  },
]

export function getFallbackReply(message: string): string {
  const rule = FALLBACK_RULES.find((candidate) => candidate.matches.test(message))
  return (
    rule?.reply ??
    "I don't have a specific answer for that, but I can help you register as a donor, browse or post blood donation requests, search donors, donate, give funds, and explain eligibility, preparation, the donation process and aftercare. For more questions, visit the **FAQs** link in the footer, or use the **Contact Us** form on the home page."
  )
}
