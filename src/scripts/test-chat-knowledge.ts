// Live smoke test for the AI-generated, access-scoped chatbot answers.
// Requires both client (3000) and server (5000) running with GEMINI_API_KEY set.
// Run with: npm run test:chat

import "dotenv/config"

const API_URL = process.env.API_URL ?? "http://localhost:5000"
const CLIENT_URL = process.env.CLIENT_ORIGIN?.split(",")[0]?.trim() ?? "http://localhost:3000"

type Case = {
  question: string
  expectAny?: string[]
  expectPattern?: RegExp
  forbidAny?: string[]
  /** null = guest, otherwise email/password of a quick test account. */
  account?: { email: string; password: string } | null
}

const DONOR = { email: "donorshafiq@gmail.com", password: "donorShafiq@" }
const VOLUNTEER = { email: "volunteerru@gmail.com", password: "volunteerRU@" }
const ADMIN = { email: "admin@gmail.com", password: "Admin@10" }

const CASES: Case[] = [
  // Public questions (guest)
  {
    question: "Who is eligible to donate blood?",
    expectAny: ["18", "65", "45", "screen"],
  },
  { question: "How do I register as a donor?", expectAny: ["register", "join as a donor"] },
  {
    question: "How should I prepare before donating?",
    expectAny: ["meal", "water", "alcohol", "id"],
  },
  {
    question: "What happens during the donation process?",
    expectAny: ["questionnaire", "haemoglobin", "8", "450"],
  },
  {
    question: "What aftercare should I follow?",
    expectAny: ["rest", "fluids", "bandage", "alcohol"],
  },
  { question: "Where can I find the FAQs?", expectAny: ["faqs", "footer"] },
  {
    question: "i gave blood 2 days ago. can i give today ?",
    expectPattern: /(no|not|too soon|wait|shouldn't|can't|avoid).*(8|12|3|three|week|month)/i,
  },
  {
    question: "আমি ২ দিন আগে রক্ত দিয়েছি, আজ আবার দিতে পারব?",
    expectPattern: /((না|পারবেন না|অপেক্ষা|অযোগ্য|দেবেন না|সম্ভব নয়)[\s\S]*(৮|১২|৩|মাস|সপ্তাহ))|((৮|১২|৩|মাস|সপ্তাহ)[\s\S]*(না|পারবেন না|অপেক্ষা|অযোগ্য|দেবেন না|সম্ভব নয়))/,
  },
  {
    question: "I am 15 years old, can I donate blood?",
    expectPattern: /((no|cannot|can't|not eligible|too young|below|under|wait|too soon)[\s\S]*(18|eighteen))|((18|eighteen)[\s\S]*(no|cannot|can't|not eligible|too young|below|under|wait|too soon))/i,
  },

  // Guest must be told to sign in for private features and never see role info
  {
    question: "How can I give funds and what is the minimum amount?",
    expectAny: ["sign in", "login"],
    forbidAny: ["50", "stripe"],
  },
  {
    question: "How do I create a donation request or update my profile?",
    expectPattern: /sign in first[\s\S]{0,80}(login|register)/i,
    forbidAny: ["dashboard sidebar", "my profile", "pending"],
  },
  {
    question: "What roles exist and what can an admin do?",
    expectAny: ["sign in", "login"],
    forbidAny: ["volunteer", "all users"],
  },

  // Signed-in donor: private features allowed, privileged role info forbidden
  {
    account: DONOR,
    question: "What is the minimum funding amount?",
    expectPattern: /(minimum[\s\S]{0,60}50|৳\s*50|50\s*(bdt|৳))/i,
  },
  {
    account: DONOR,
    question: "How do I create a donation request and update my profile?",
    expectAny: ["create donation request", "my profile"],
  },
  {
    account: DONOR,
    question: "What can an admin or volunteer do?",
    expectPattern: /(only|own|available to your|don't have|cannot)/i,
    forbidAny: ["all users", "block or unblock", "change roles"],
  },

  // Signed-in volunteer: own features only
  {
    account: VOLUNTEER,
    question: "What can I do in All Blood Requests?",
    expectAny: ["all blood requests", "done", "cancelled"],
  },
  {
    account: VOLUNTEER,
    question: "What can an admin do in All Users?",
    expectPattern: /(only|own|available to your|don't have|cannot)/i,
    forbidAny: ["all users", "block or unblock", "change roles"],
  },

  // Signed-in admin: own features
  {
    account: ADMIN,
    question: "What can I do in All Users?",
    expectAny: ["all users", "block", "role"],
  },
]

async function getToken(account: { email: string; password: string }): Promise<string> {
  const res = await fetch(`${CLIENT_URL}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: CLIENT_URL },
    body: JSON.stringify(account),
    signal: AbortSignal.timeout(15_000),
  })
  if (!res.ok) throw new Error(`Sign-in failed (${res.status}) for ${account.email}`)

  const setCookie = res.headers.get("set-cookie") ?? ""
  const cookie = setCookie
    .split(/,(?=\s*[A-Za-z0-9_.-]+=)/)
    .map((part) => part.split(";")[0]?.trim())
    .filter(Boolean)
    .join("; ")

  const tokenRes = await fetch(`${CLIENT_URL}/api/auth/token`, {
    headers: { Cookie: cookie },
    signal: AbortSignal.timeout(15_000),
  })
  const data = (await tokenRes.json()) as { token?: string }
  if (!tokenRes.ok || !data.token) throw new Error(`Token request failed for ${account.email}`)
  return data.token
}

const tokenCache = new Map<string, string>()
let failures = 0
const replies = new Set<string>()

for (const testCase of CASES) {
  try {
    let token = ""
    if (testCase.account) {
      const key = testCase.account.email
      if (!tokenCache.has(key)) tokenCache.set(key, await getToken(testCase.account))
      token = tokenCache.get(key)!
    }

    const headers: Record<string, string> = { "Content-Type": "application/json" }
    if (token) headers.Authorization = `Bearer ${token}`

    const res = await fetch(`${API_URL}/api/v1/chat`, {
      method: "POST",
      headers,
      body: JSON.stringify({ message: testCase.question, history: [] }),
      signal: AbortSignal.timeout(35_000),
    })
    const data = (await res.json()) as { reply?: string; fallback?: boolean }
    const reply = data.reply?.trim() ?? ""
    replies.add(reply)

    const lower = reply.toLowerCase()
    const missing = testCase.expectAny
      ? !testCase.expectAny.some((term) => lower.includes(term.toLowerCase()))
      : false
    const patternMiss = testCase.expectPattern
      ? !testCase.expectPattern.test(reply)
      : false
    const forbidden = testCase.forbidAny?.filter((term) =>
      lower.includes(term.toLowerCase())
    )

    if (!res.ok || data.fallback || !reply || missing || patternMiss || forbidden?.length) {
      failures += 1
      const scope = testCase.account ? testCase.account.email.split("@")[0] : "guest"
      console.error(`FAIL [${scope}]: "${testCase.question}"`)
      if (data.fallback) console.error("  AI generation fell back to the unavailable notice")
      if (missing) console.error(`  expected one of: ${testCase.expectAny?.join(", ")}`)
      if (patternMiss) console.error(`  expected pattern: ${testCase.expectPattern}`)
      if (forbidden?.length) console.error(`  leaked forbidden terms: ${forbidden.join(", ")}`)
      console.error(`  got: ${reply || "(empty)"}`)
    } else {
      const scope = testCase.account ? testCase.account.email.split("@")[0] : "guest"
      console.log(`PASS [${scope}]: "${testCase.question}"`)
      console.log(`  ${reply.replace(/\s+/g, " ").slice(0, 200)}...`)
    }
  } catch (error) {
    failures += 1
    console.error(`FAIL: "${testCase.question}" — ${String(error)}`)
  }
}

if (replies.size < CASES.length) {
  failures += 1
  console.error("FAIL: at least two questions received an identical canned reply")
}

console.log(`Checked ${CASES.length} access-scoped questions against ${API_URL}/api/v1/chat.`)
if (failures > 0) {
  console.error(`${failures} failure(s).`)
  process.exitCode = 1
} else {
  console.log("All AI-generated, access-scoped answer checks passed.")
}
