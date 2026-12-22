// Sanity check for the trained basic-question knowledge base.
// Run with: npm run test:chat

import {
  GENERIC_HELP_BN,
  GENERIC_HELP_EN,
  getKnowledgeReply,
  getQuickReply,
} from "../config/chat-knowledge.js"

type Case = {
  question: string
  contains?: string
  /** Whether the high-confidence fast path should answer this directly. */
  quick?: boolean
}

const CASES: Case[] = [
  // The reported question and its variations
  {
    question: "I am 15 years old. can i donate blood ?",
    contains: "below the usual minimum age of 18",
    quick: true,
  },
  { question: "Can a 16 year old donate blood?", contains: "18", quick: true },
  { question: "I'm 17, am I eligible to donate?", contains: "18", quick: true },
  { question: "What is the minimum age to donate blood?", contains: "18", quick: true },
  { question: "Can minors donate blood?", contains: "under 18", quick: true },
  { question: "আমি ১৫ বছর, রক্ত দিতে পারব?", contains: "১৮", quick: true },
  { question: "Can a 70 year old donate blood?", contains: "65", quick: true },
  { question: "I weigh 40 kg, can I donate?", contains: "45–50 kg", quick: true },
  { question: "What is the minimum weight to donate blood?", contains: "45–50 kg", quick: true },

  // Personal health & eligibility
  { question: "Who is eligible to donate blood?", contains: "18–65", quick: true },
  { question: "Am I eligible to donate blood?", contains: "screening", quick: true },
  { question: "How often can I donate blood?", contains: "8–12 weeks", quick: true },
  { question: "Can I donate if I have a fever or cold?", contains: "recovered", quick: true },
  { question: "Can I donate with low haemoglobin or anaemia?", contains: "haemoglobin", quick: true },
  { question: "Can I donate if I have diabetes or high blood pressure?", contains: "medicines", quick: true },
  { question: "Can I donate blood if I have HIV or hepatitis?", contains: "screen", quick: true },
  { question: "Can I donate while pregnant or breastfeeding?", contains: "pregnant", quick: true },
  { question: "Can I donate after taking antibiotics or a vaccine?", contains: "medicines", quick: true },
  { question: "Can I donate after getting a tattoo?", contains: "tattoo", quick: true },
  { question: "Can I donate after drinking alcohol or smoking?", contains: "alcohol", quick: true },
  { question: "Can O negative donate to everyone?", contains: "cross-matching", quick: true },

  // Preparation
  { question: "How should I prepare before donating?", contains: "sleep well", quick: true },
  { question: "What should I eat before donating blood?", contains: "healthy meal", quick: true },
  { question: "Can I donate on an empty stomach or while fasting for Ramadan?", contains: "empty stomach", quick: true },
  { question: "What documents should I bring to donate blood?", contains: "photo ID", quick: true },
  { question: "রক্ত দেওয়ার আগে কী খাব?", contains: "খাবার" },

  // Process
  { question: "What happens during the donation process?", contains: "questionnaire", quick: true },
  { question: "How long does blood donation take and how much blood is taken?", contains: "450–500 ml", quick: true },
  { question: "Is blood donation safe and does it hurt?", contains: "sterile", quick: true },
  { question: "Is blood donation free or do they pay you?", contains: "free", quick: true },
  { question: "Where can I donate blood near me?", contains: "blood bank", quick: true },
  { question: "Can I donate platelets or plasma?", contains: "platelets", quick: true },
  { question: "Do I need an appointment to donate blood?", contains: "walk-ins", quick: true },
  { question: "Where does my donated blood go?", contains: "tested", quick: true },

  // Aftercare
  { question: "What aftercare should I follow?", contains: "10–15 minutes", quick: true },
  { question: "Can I exercise or drink alcohol after donating?", contains: "strenuous", quick: true },
  { question: "I feel dizzy and have a bruise after donating, what should I do?", contains: "contact the donation centre", quick: true },

  // Platform how-to
  { question: "What is RoktoChai?", contains: "Bangladesh", quick: true },
  { question: "How do I register as a donor?", contains: "Register", quick: true },
  { question: "How do I log in? I forgot my password.", contains: "Login", quick: true },
  { question: "Do I need email verification or social login?", contains: "social login", quick: true },
  { question: "Where can I find blood donation requests?", contains: "Donation Requests", quick: true },
  { question: "How do I create a donation request?", contains: "Create Donation Request", quick: true },
  { question: "What do the request statuses mean?", contains: "pending", quick: true },
  { question: "How do I donate to a request?", contains: "Donate", quick: true },
  { question: "Can I edit or delete my request?", contains: "pending", quick: true },
  { question: "How do I search for donors?", contains: "Search Donors", quick: true },
  { question: "Can I change my profile details or email?", contains: "email", quick: true },
  { question: "What are the user roles?", contains: "volunteer", quick: true },
  { question: "What happens if my account is blocked?", contains: "funds", quick: true },
  { question: "How can I give funds?", contains: "Give Fund", quick: true },
  { question: "Where can I see the total funds?", contains: "Funding", quick: true },
  { question: "Where can I find the FAQs?", contains: "FAQs", quick: true },
  { question: "I still need help, what should I do?", contains: "Contact Us", quick: true },
  { question: "Is the chatbot's advice medical advice?", contains: "medical advice", quick: true },
  { question: "How many donors are on RoktoChai right now?", contains: "live data", quick: true },
  { question: "Is my personal data private?", contains: "private", quick: true },
  { question: "কীভাবে রেজিস্টার করব?", contains: "Register" },
  { question: "রক্তের অনুরোধ কোথায় পাব?", contains: "Donation Requests" },
]

let failures = 0

for (const testCase of CASES) {
  const reply = getKnowledgeReply(testCase.question)
  const expected = testCase.contains?.toLowerCase()
  const missing = expected && !reply.toLowerCase().includes(expected)
  const generic =
    reply === GENERIC_HELP_EN || reply === GENERIC_HELP_BN

  if (missing || generic) {
    failures += 1
    console.error(`FAIL: "${testCase.question}"`)
    if (missing) console.error(`  expected to contain: "${testCase.contains}"`)
    if (generic) console.error("  returned generic refusal")
    console.error(`  got: ${reply}`)
  }

  if (testCase.quick) {
    const quick = getQuickReply(testCase.question)
    if (!quick || quick !== reply) {
      failures += 1
      console.error(`FAIL (quick): "${testCase.question}"`)
      console.error(`  got: ${quick ?? "null"}`)
    }
  }
}

// Ambiguous short replies must be left to the LLM with conversation history.
for (const short of ["yes", "no", "A+", "Dhaka", "tomorrow", "ok"]) {
  if (getQuickReply(short) !== null) {
    failures += 1
    console.error(`FAIL (short reply should defer to LLM): "${short}"`)
  }
}

console.log(`Checked ${CASES.length} basic questions + 6 short replies.`)
if (failures > 0) {
  console.error(`${failures} failure(s).`)
  process.exitCode = 1
} else {
  console.log("All basic-question checks passed.")
}
