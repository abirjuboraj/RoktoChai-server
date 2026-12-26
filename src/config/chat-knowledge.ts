// Factual knowledge base for the RoktoChai AI assistant.
// This file contains ONLY facts — no pre-written answers, no regex answer
// selection. The model reads the section that matches the caller's verified
// sign-in state and role, then generates a fresh, question-specific reply.
// Keep these facts in sync with the real routes, guards and data/faqs.ts.

export type ChatAccess = {
  signedIn: boolean
  role: "admin" | "donor" | "volunteer"
  status: "active" | "blocked"
}

const BLOOD_DONATION_FACTS = `### Blood donation — eligibility and deferral rules
- Usual donor age: 18–65 (some centres allow up to 70 with medical approval). Minimum age is 18.
- Usual minimum weight: 45–50 kg (centre-dependent).
- Whole-blood donation interval: about 8–12 weeks (roughly 3 months) between donations. Platelet or plasma donations have shorter intervals; component donation rules vary by centre.
- Donors must be healthy, free from fever/cold/flu/active infection, and have acceptable haemoglobin. Most centres ask for at least a few symptom-free days after an illness (such as COVID-19 or dengue) before donating.
- Low haemoglobin (anaemia) or low iron usually means waiting; the centre checks haemoglobin with a quick test before every donation.
- Not allowed while pregnant or breastfeeding; most centres also ask for a waiting period after childbirth. Menstruation is not usually a reason to defer, but tell the screening team how you feel.
- Long-term conditions (diabetes, high/low blood pressure, heart disease, asthma, kidney/liver disease, cancer, thyroid, epilepsy, stroke) and their medicines may affect eligibility; well-controlled conditions may still be allowed under the centre's rules. Bring a list of all medicines.
- Some medicines (certain antibiotics, blood thinners such as warfarin/aspirin, insulin) and recent vaccinations can temporarily postpone donation; many routine medicines are fine.
- New tattoo or piercing: most centres require a deferral period (often several months for a tattoo, depending on local rules and healing). Dental extraction or acupuncture can also cause a short deferral.
- Alcohol: avoid for about 24 hours before donating and do not donate while intoxicated or under the influence of drugs. Best to avoid smoking right before and after donating.
- Every donation is screened confidentially for infections such as HIV, hepatitis B/C and syphilis; a positive result or relevant risk means deferral.
- Blood group compatibility is confirmed by the hospital or blood bank with cross-matching before transfusion. O negative is often called a universal red-cell donor and AB positive a universal recipient.

### Blood donation — preparation
- Sleep well, eat a normal healthy meal, and drink plenty of water beforehand.
- Do not donate on an empty stomach or while fasting. During Ramadan, ask the centre about a suitable time (often after iftar).
- Avoid alcohol and heavy or fatty food for about 24 hours before donating.
- Bring a photo ID (NID or passport) and a list of any medicines; a short health questionnaire is filled in at the centre.

### Blood donation — process
- Steps: registration and a short health questionnaire, a health and haemoglobin check, the blood draw, then rest and refreshments.
- The draw takes about 8–12 minutes and collects roughly 450–500 ml of whole blood. Including registration and screening, plan for about 30–45 minutes at the centre plus a short rest.
- Whole blood is the most common type; some centres also collect platelets or plasma by machine, which takes longer and has different eligibility rules.
- Voluntary blood donation is free: no fee to donate and no payment for giving blood. Trained staff use a new, sterile, single-use needle for every donor, and donors are monitored during the draw. A brief pinch and slight soreness afterwards are normal; serious reactions are uncommon.
- Physical donation happens at a licensed hospital blood bank, government collection centre, or authorised camp. RoktoChai does not operate physical centres, book appointments or schedule collections. Walk-in vs. booking rules depend on the centre.
- Collected blood is tested for infections, typed and stored safely by the blood bank until cross-matched with a patient.

### Blood donation — aftercare
- Rest for 10–15 minutes after the draw, drink extra fluids, eat a snack, and keep the bandage on for a few hours.
- For the rest of the day, avoid strenuous exercise, heavy lifting and alcohol; avoid driving or operating machinery if light-headed.
- Mild soreness, a small bruise or brief light-headedness can happen. If bleeding continues, you feel faint, or you remain unwell, contact the donation centre or a healthcare professional right away.`

const PUBLIC_SITE_FACTS = `### RoktoChai — public information available without signing in
- RoktoChai is a blood-donation platform in Bangladesh connecting voluntary donors with people who need blood.
- Public Donation Requests: click **Donation Requests** in the navbar to browse pending requests. Each entry shows recipient name, location, blood group, date and time, with a blood-group filter and card/table view switcher. Click **View** for full details, which requires logging in.
- Donor search: click **Search Donors** in the home banner, choose a blood group, district and upazila, then click **Search**. No donor data is shown before searching; results appear below the form. Only active accounts appear in donor search.
- Registration: click **Register** in the navbar or **Join as a donor** in the home banner. Fields: name, email, avatar (uploaded via ImgBB), blood group, district, upazila, password, confirm password. New accounts get active status.
- Login: click **Login** in the navbar and enter email and password. There is no social login, email verification, or forgot-password/reset flow yet.
- FAQs: **FAQs** link in the footer of any page (under Explore). Help: **Contact Us** form on the home page, support details in the footer, or the **Ask AI** button in the bottom-right corner. No live phone number or emergency service is provided.
- The assistant gives general information only, not medical advice or diagnosis. The donation centre's screening is the final authority on eligibility; consult a qualified healthcare professional for personal medical advice.`

const PRIVATE_BASE_FACTS = `### Funding (signed-in only)
- Click **Funding** in the navbar, then click **Give Fund**. Enter a whole amount in BDT (৳) and complete payment through Stripe Checkout.
- Minimum contribution is **৳ 50** and maximum is **৳ 1,000,000**; the amount must be a whole number of BDT. Preset amounts shown are ৳ 200, ৳ 500, ৳ 1,000 and ৳ 2,500.
- The Funding page shows a contributor table (name, amount, date) and the aggregated total funds. Success and cancel result pages require a real Stripe checkout session; payment is verified before being recorded.

### Your donation requests (signed-in only)
- Request details: from **Donation Requests** in the navbar, click **View** on a request to open its private details page. To donate, click **Donate** and confirm in the modal (your name and email are read-only). Confirming moves the request from **pending** to **inProgress**.
- Create a request: dashboard sidebar → **Create Donation Request**. Your name and email are read-only; fill recipient name, district, upazila, hospital, full address, blood group, donation date, donation time and a message. Status always starts as **pending**.
- Lifecycle: **pending** → (donor confirms) **inProgress** → **done** or **cancelled**. Done/cancel actions are available only while inProgress.
- **My Donation Requests** in the dashboard sidebar lists your own requests with a status filter (pending / inProgress / done / cancelled). Dashboard home shows a welcome message plus up to 3 of your most recent requests and a "view my all request" button.
- Edit/delete: you can edit or delete only your own **pending** requests, using the actions in **My Donation Requests** or on the dashboard home.

### Your profile (signed-in only)
- Dashboard sidebar → **My Profile**; use the edit toggle to update your name, avatar, district, upazila and blood group. Your account email can never be changed.`

const BLOCKED_FACTS = `### Current account restriction
- This account's status is blocked. You cannot create donation requests, edit pending requests, confirm donations to requests, or update request status.
- You can still browse public requests, view request details, use the dashboard, update your profile, and give funds. For account questions, use the **Contact Us** form on the home page.`

const VOLUNTEER_FACTS = `### Your dashboard (volunteer access)
- Sidebar link **All Blood Requests** shows every donation request with status filtering; you can view details and update an inProgress request to **done** or **cancelled**. You cannot move a request from pending to inProgress, confirm donations, or edit/delete requests there.`

const ADMIN_FACTS = `### Your dashboard (admin access)
- Sidebar link **All Blood Requests** shows every donation request with status filtering, details, edit/delete, and status management.
- Sidebar link **All Users** shows a table of accounts with an active/blocked filter, avatar, email, name, role, status, and controls to block/unblock accounts and change roles. You cannot change your own role or block yourself.
- Dashboard home shows three stat cards (total donors, total funding, total requests) and daily/weekly/monthly donation charts plus a status breakdown.`

/**
 * Returns ONLY the factual sections the verified caller is allowed to know.
 * Guests never receive private-route facts; non-admin/volunteer users never
 * receive privileged-role facts.
 */
export function getKnowledgeForAccess(access: ChatAccess): string {
  const sections: string[] = [BLOOD_DONATION_FACTS, PUBLIC_SITE_FACTS]

  if (access.signedIn) {
    sections.push(PRIVATE_BASE_FACTS)
    if (access.role === "volunteer") sections.push(VOLUNTEER_FACTS)
    if (access.role === "admin") sections.push(ADMIN_FACTS)
    if (access.status === "blocked") sections.push(BLOCKED_FACTS)
  }

  return sections.join("\n\n")
}
