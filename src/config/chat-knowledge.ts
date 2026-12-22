// Curated basic-question knowledge base for the RoktoChai assistant.
// Used by the deterministic answer engine (chat-fallback.ts) whenever the AI
// model is unavailable, and kept aligned with chat-prompt.ts so both paths give
// the same conservative, grounded answers.
//
// Keep answers short (2-6 sentences), friendly, and grounded in the site
// knowledge. Never diagnose, never declare a specific person definitively
// eligible, and always defer the final decision to the donation centre.

type Pattern = { re: RegExp; weight: number }

export type KnowledgeEntry = {
  id: string
  patterns: Pattern[]
  /** Tie-breaker bonus for more specific intents. */
  priority?: number
  en: string
  bn?: string
}

const p = (re: RegExp, weight = 2): Pattern => ({ re, weight })

const CENTRE_NOTE =
  "The donation centre makes the final decision after screening, so please consult a healthcare professional for personal medical advice."

const FAQ_POINTER =
  "You can also find more answers at the **FAQs** link in the footer of any page."

export const GENERIC_HELP_EN =
  "I don't have a specific answer for that, but I can help you register as a donor, browse or post blood donation requests, search donors, donate, give funds, and explain eligibility, preparation, the donation process and aftercare. For more questions, visit the **FAQs** link in the footer, or use the **Contact Us** form on the home page."

export const GENERIC_HELP_BN =
  "এই প্রশ্নের নির্দিষ্ট উত্তর আমার কাছে নেই, তবে আমি ডোনার হিসেবে নিবন্ধন, রক্তের অনুরোধ দেখা বা তৈরি করা, ডোনার খোঁজা, রক্তদান, ফান্ড দেওয়া এবং যোগ্যতা, প্রস্তুতি, রক্তদান প্রক্রিয়া ও পরবর্তী যত্ন সম্পর্কে সাহায্য করতে পারি। আরও উত্তরের জন্য পেজের নিচের **FAQs** লিংক বা হোম পেজের **Contact Us** ফর্ম ব্যবহার করুন।"

// Ordered from most specific to most general; score decides the winner.
export const CHAT_KNOWLEDGE: KnowledgeEntry[] = [
  // ---------------------------------------------------------------------------
  // Eligibility: age, weight, and personal health questions
  // ---------------------------------------------------------------------------
  {
    id: "age-limit",
    patterns: [
      p(/\b(?:minimum|max(?:imum)?|legal|upper|lower)\s+age\b/i, 4),
      p(/\bage\s+(?:limit|requirement|to\s+donate)\b/i, 4),
      p(/\byears?\s+old\b|\byrs?\s+old\b|\by\.?o\.?\b/i, 3),
      p(/\b(?:under\s*18|below\s*18|less\s+than\s+18|over\s*65|above\s*65)\b/i, 4),
      p(/\b(?:minor|minors|teenager|teenagers|teen|teens|child|children|kid|kids|school\s+student)\b/i, 3),
      p(/\bhow\s+old\s+(?:do|must|should|can)\b/i, 4),
      p(/\b(?:18|19|20|60|65|70)\s*(?:years?\s+old|yrs?)\b/i, 3),
      p(/বয়স|বয়স|বছর|নাবালক|কিশোর/i, 3),
      p(/\bage\b/i, 1),
    ],
    priority: 3,
    en: `In general, you must be at least 18 years old to donate blood, and most donation centres set an upper age limit around 65 (some allow up to 70 with medical approval). If you are under 18, please wait until you turn 18 — you can still help by sharing genuine donation requests on RoktoChai with eligible adults or by supporting the community with funds. ${CENTRE_NOTE}`,
    bn: `সাধারণত রক্ত দেওয়ার জন্য কমপক্ষে ১৮ বছর বয়স হতে হয় এবং বেশিরভাগ রক্তদান কেন্দ্রে সর্বোচ্চ বয়স প্রায় ৬৫ বছর (কিছু কেন্দ্র চিকিৎসকের অনুমতিতে ৭০ পর্যন্ত অনুমতি দেয়)। ১৮ বছরের কম হলে এখন রক্ত দিতে পারবেন না; ১৮ বছর পূর্ণ হওয়ার পর যোগ্যতা পূরণ করলে RoktoChai-এ ডোনার হিসেবে নিবন্ধন করতে পারেন। এখন অনুপযুক্ত প্রার্থীদের সাহায্য করতে রক্তের অনুরোধ শেয়ার করতে পারেন বা ফান্ড দিতে পারেন। ${CENTRE_NOTE}`,
  },
  {
    id: "weight",
    patterns: [
      p(/\b(?:minimum|min|under|below|less\s+than)\s*weight\b/i, 4),
      p(/\b(?:kg|kgs|kilograms?|কেজি)\b/i, 3),
      p(/\bweigh(?:s|ing)?\b/i, 3),
      p(/\b(?:underweight|too\s+thin|skinny|body\s+weight)\b/i, 3),
      p(/ওজন|কেজি/i, 3),
    ],
    priority: 3,
    en: `Donors generally need to weigh at least 45–50 kg, depending on the donation centre's rules. If you are below that, you may be asked to wait until you meet the minimum weight. ${CENTRE_NOTE}`,
    bn: `সাধারণত রক্তদাতার ওজন কমপক্ষে ৪৫–৫০ কেজি হতে হয় (কেন্দ্রভেদে নিয়ম কিছুটা ভিন্ন হতে পারে)। এই ন্যূনতম ওজনের কম হলে আপনাকে অপেক্ষা করতে বলা হতে পারে। ${CENTRE_NOTE}`,
  },
  {
    id: "how-often",
    patterns: [
      p(/\bhow\s+often\b/i, 4),
      p(/\b(?:how\s+many\s+times|frequency|interval|gap|wait\s+before|again|next\s+time)\b/i, 3),
      p(/\b(?:3\s+months?|three\s+months?|8\s*[-–]\s*12\s+weeks?|56\s+days?|2\s+weeks?)\b/i, 3),
      p(/কত\s*দিন|কত\s*মাস|আবার|পরের\s*বার/i, 3),
    ],
    priority: 2,
    en: "For whole blood donation, most centres ask you to wait about 8–12 weeks (roughly 3 months) between donations; platelet or plasma donations have shorter intervals. The centre will confirm the exact waiting period based on your donation history and health.",
    bn: "সম্পূর্ণ রক্তদানের ক্ষেত্রে বেশিরভাগ কেন্দ্রে দুই দানের মাঝে প্রায় ৮–১২ সপ্তাহ (প্রায় ৩ মাস) অপেক্ষা করতে হয়; প্লেটলেট বা প্লাজমা দানের ব্যবধান কম। আপনার আগের দান ও স্বাস্থ্য অনুযায়ী কেন্দ্রই নির্দিষ্ট সময় নিশ্চিত করবে।",
  },
  {
    id: "general-eligibility",
    patterns: [
      p(/\b(?:who\s+can\s+donate|who\s+is\s+eligible|am\s+i\s+eligible|criteria|requirements?)\b/i, 4),
      p(/\b(?:eligib\w*|qualif\w*)\b/i, 3),
      p(/\b(?:can\s+i\s+donate|can\s+we\s+donate|am\s+i\s+(?:able|allowed|fit)|fit\s+to\s+donate|safe\s+to\s+donate|allowed\s+to\s+donate)\b/i, 2),
      p(/^\s*can\s+i\s+donate\s+blood\s*(?:\?|now|today)?\s*$/i, 5),
      p(/যোগ্যতা|যোগ্য|দিতে\s*পারব|পারব\s*কি|কারা\s*দিতে/i, 4),
    ],
    priority: 1,
    en: `In general, healthy adults aged 18–65 who weigh at least 45–50 kg can donate, provided they are free from fever or infection, have acceptable haemoglobin, are not pregnant or breastfeeding, and respect the minimum gap since a previous donation. ${CENTRE_NOTE}`,
    bn: `সাধারণত ১৮–৬৫ বছর বয়সী, কমপক্ষে ৪৫–৫০ কেজি ওজনের সুস্থ প্রাপ্তবয়স্করা রক্ত দিতে পারেন, তবে জ্বর বা সংক্রমণ না থাকা, হিমোগ্লোবিন ঠিক থাকা, গর্ভাবস্থা বা স্তন্যদান না হওয়া এবং আগের দানের নির্দিষ্ট ব্যবধান পূরণ হওয়া আবশ্যক। ${CENTRE_NOTE}`,
  },
  {
    id: "fever-illness",
    patterns: [
      p(/\b(?:fever|cold|flu|cough|sore\s+throat|sick|illness|unwell|infection| covid|covid[-\s]?19|dengue|malaria|jaundice|typhoid|tuberculosis|stomach\s+bug|diarrhoea|diarrhea)\b/i, 4),
      p(/জ্বর|সর্দি|কাশি|অসুস্থ|সংক্রমণ|ডেঙ্গু|ম্যালেরিয়া|কোভিড/i, 3),
    ],
    priority: 3,
    en: `If you have a fever, cold, flu, active infection, or are still recovering from an illness like COVID-19 or dengue, you should wait until you have fully recovered (most centres ask for at least a few days symptom-free). ${CENTRE_NOTE}`,
    bn: `জ্বর, সর্দি, ফ্লু, সক্রিয় সংক্রমণ বা কোভিড/ডেঙ্গু থেকে সম্পূর্ণ সুস্থ হওয়ার আগে রক্ত দেওয়া উচিত নয় (বেশিরভাগ কেন্দ্রে কয়েক দিন লক্ষণমুক্ত থাকতে বলা হয়)। ${CENTRE_NOTE}`,
  },
  {
    id: "haemoglobin-anemia",
    patterns: [
      p(/\b(?:h(?:a)?emoglobin|h(?:a)?b\b|an(?:a)?emia|low\s+(?:blood|iron|hb)|iron\s+deficiency|low\s+iron)\b/i, 4),
      p(/হিমোগ্লোবিন|রক্তাল্পতা|আয়রন|আইরন/i, 3),
    ],
    priority: 3,
    en: `A low haemoglobin level (anaemia) or low iron usually means you should wait and focus on recovery; the donation centre checks your haemoglobin with a quick test before every donation. ${CENTRE_NOTE}`,
    bn: `হিমোগ্লোবিন কম থাকলে (রক্তাল্পতা বা আয়রনের ঘাটতি) সাধারণত অপেক্ষা করতে হয়; প্রতিটি দানের আগে কেন্দ্রে দ্রুত হিমোগ্লোবিন পরীক্ষা করা হয়। ${CENTRE_NOTE}`,
  },
  {
    id: "chronic-conditions",
    patterns: [
      p(/\b(?:diabet\w*|blood\s+pressure|hypertension|hypotension|heart\s+(?:disease|condition|problem)|cardiac|asthma|kidney|liver|cancer|thyroid|epilepsy|seizure|stroke)\b/i, 4),
      p(/ডায়াবেটিস|ডায়াবেটিস|রক্তচাপ|হৃদরোগ|হাঁপানি|কিডনি|লিভার|ক্যান্সার/i, 3),
    ],
    priority: 3,
    en: `Some long-term conditions and their medicines can affect eligibility, and well-controlled conditions may still be allowed depending on the centre's guidelines. Please bring a list of your medicines and ask the donation centre's screening team. ${CENTRE_NOTE}`,
    bn: `কিছু দীর্ঘমেয়াদি রোগ ও ওষুধ যোগ্যতাকে প্রভাবিত করতে পারে, তবে নিয়ন্ত্রণে থাকলে কেন্দ্রের নিয়ম অনুযায়ী অনুমোদন মিলতে পারে। ওষুধের তালিকা সঙ্গে নিয়ে কেন্দ্রের স্ক্রিনিং দলের সঙ্গে কথা বলুন। ${CENTRE_NOTE}`,
  },
  {
    id: "hiv-hepatitis",
    patterns: [
      p(/\b(?:hiv|aids|hepatitis\s*[abc]|syphilis|std|sti|sexually\s+transmitted)\b/i, 4),
      p(/এইচআইভি|হেপাটাইটিস|যৌন\s*রোগ/i, 3),
    ],
    priority: 3,
    en: "Blood donation centres screen every donation for infections such as HIV, hepatitis B/C and syphilis, and anyone with a positive result or relevant risk is deferred from donating. Screening is confidential, and only a qualified healthcare professional or the donation centre can advise on your specific situation.",
    bn: "প্রতিটি রক্তদানে এইচআইভি, হেপাটাইটিস বি/সি ও সিফিলিসের মতো সংক্রমণের স্ক্রিনিং করা হয় এবং ইতিবাচক ফলাফল বা ঝুঁকি থাকলে দান স্থগিত করা হয়। স্ক্রিনিং গোপনীয়; আপনার নির্দিষ্ট পরিস্থিতিতে কেন্দ্র বা যোগ্য চিকিৎসকই পরামর্শ দিতে পারবেন।",
  },
  {
    id: "pregnancy",
    patterns: [
      p(/\b(?:pregnan\w*|breastfeed\w*|nursing|menstruat\w*|period|menses|monthly\s+cycle)\b/i, 4),
      p(/গর্ভাবস্থা|গর্ভবতী|স্তন্যদান|মাসিক/i, 3),
    ],
    priority: 3,
    en: `If you are pregnant or breastfeeding, you should not donate blood; most centres also ask you to wait for a period after childbirth. Menstruation is not usually a reason to defer, but let the screening team know how you feel. ${CENTRE_NOTE}`,
    bn: `গর্ভাবস্থা বা স্তন্যদানের সময় রক্ত দেওয়া উচিত নয়; প্রসবের পরেও কেন্দ্র নির্দিষ্ট সময় অপেক্ষা করতে বলতে পারে। মাসিক সাধারণত বাধা নয়, তবে স্ক্রিনিং দলকে অবগত করুন। ${CENTRE_NOTE}`,
  },
  {
    id: "medication-vaccine",
    patterns: [
      p(/\b(?:medic(?:ine|ation|ations)|drug|drugs|tablet|tablets|pill|pills|antibiotic\w*|vaccin\w*|injection|insulin|blood\s+thinner|warfarin|aspirin)\b/i, 3),
      p(/ওষুধ|টিকা|ভ্যাকসিন|ইনজেকশন|অ্যান্টিবায়োটিক/i, 3),
    ],
    priority: 2,
    en: `Some medicines (such as certain antibiotics or blood thinners) and recent vaccinations can temporarily postpone donation, while many routine medicines are fine. Bring a list of everything you take and let the donation centre's screening team decide. ${CENTRE_NOTE}`,
    bn: `কিছু ওষুধ (যেমন কিছু অ্যান্টিবায়োটিক বা রক্ত পাতলা করার ওষুধ) ও সাম্প্রতিক টিকা সাময়িকভাবে দান পিছিয়ে দিতে পারে, আবার অনেক নিয়মিত ওষুধে সমস্যা হয় না। সব ওষুধের তালিকা নিয়ে কেন্দ্রের স্ক্রিনিং দলের সিদ্ধান্ত নিন। ${CENTRE_NOTE}`,
  },
  {
    id: "tattoo-piercing",
    patterns: [
      p(/\b(?:tattoo\w*|pierc\w*|body\s+art|dental\s+(?:work|extraction)|tooth\s+extraction|acupuncture)\b/i, 4),
      p(/ট্যাটু|পার্সিং|দাঁত\s*তোলা|দাঁতের\s*চিকিৎসা/i, 3),
    ],
    priority: 2,
    en: "After a new tattoo, piercing, or dental extraction, most centres ask you to wait for a short deferral period (often several months for a tattoo, depending on local rules and healing) to reduce infection risk. The donation centre will confirm based on its guidelines.",
    bn: "নতুন ট্যাটু, পার্সিং বা দাঁত তোলার পর সংক্রমণের ঝুঁকি কমাতে বেশিরভাগ কেন্দ্রে কিছু সময় অপেক্ষা করতে হয় (ট্যাটুর ক্ষেত্রে প্রায় কয়েক মাস, স্থানীয় নিয়ম ও সুস্থতার ওপর নির্ভর করে)। কেন্দ্রই নির্দিষ্ট সময় নিশ্চিত করবে।",
  },
  {
    id: "alcohol-smoking",
    patterns: [
      p(/\b(?:alcohol|beer|wine|liquor|drunk|drinking|smok\w*|cigarette|vape|tobacco|drug\s+use)\b/i, 3),
      p(/মদ|অ্যালকোহল|ধূমপান|সিগারেট/i, 3),
    ],
    priority: 1,
    en: `Avoid alcohol and heavy or fatty food for about 24 hours before donating, and don't donate while intoxicated or under the influence of drugs. Smoking is best avoided right before and after your donation. ${CENTRE_NOTE}`,
    bn: `দানের আগে প্রায় ২৪ ঘণ্টা মদ ও ভারী/চর্বিযুক্ত খাবার এড়িয়ে চলুন এবং নেশার অবস্থায় রক্ত দেবেন না। দানের ঠিক আগে ও পরে ধূমপানও এড়ানো ভালো। ${CENTRE_NOTE}`,
  },
  {
    id: "blood-group-compatibility",
    patterns: [
      p(/\b(?:blood\s+group|blood\s+type|a\+|a-|b\+|b-|o\+|o-|ab\+|ab-|o\s+negative|o\s+positive|ab\s+positive|a\s+positive|b\s+negative)\b/i, 3),
      p(/\b(?:universal\s+donor|universal\s+recipient|compatible|compatibility|who\s+can\s+(?:donate\s+to|receive\s+from)|donate\s+to\s+everyone)\b/i, 4),
      p(/রক্তের\s*গ্রুপ|ব্লাড\s*গ্রুপ|ও\s*নেগেটিভ|ইউনিভার্সাল/i, 3),
    ],
    priority: 3,
    en: "Blood group compatibility is checked by the hospital or blood bank with proper cross-matching before any transfusion — for example, O negative is often called a universal red-cell donor and AB positive a universal recipient. On RoktoChai, you can filter Donation Requests or search donors by blood group, district and upazila, but always confirm compatibility with the donation centre.",
    bn: "রক্তদানের আগে হাসপাতাল বা ব্লাড ব্যাংক সঠিক ক্রস-ম্যাচিং পরীক্ষা করে নিশ্চিত করে (যেমন O নেগেটিভকে সার্বজনীন দাতা ও AB পজিটিভকে সার্বজনীন গ্রহীতা বলা হয়)। RoktoChai-এ আপনি রক্তের গ্রুপ, জেলা ও উপজেলা অনুযায়ী অনুরোধ বা ডোনার খুঁজতে পারেন, তবে চূড়ান্ত মিল নিশ্চিত করবেন কেন্দ্র।",
  },

  // ---------------------------------------------------------------------------
  // Preparation before donating
  // ---------------------------------------------------------------------------
  {
    id: "fasting-ramadan",
    patterns: [
      p(/\b(?:fasting|fast|empty\s+stomach|ramadan|roza|rozah|if\s+i\s+skip\s+(?:breakfast|lunch|dinner))\b/i, 4),
      p(/উপবাস|রোজা|রমজান|খালি\s*পেট/i, 4),
    ],
    priority: 3,
    en: "Don't donate on an empty stomach or while fasting — eat a normal healthy meal and drink plenty of water first. If you are fasting during Ramadan, speak with the donation centre about the best time (often after iftar or closer to suhoor) and how you feel.",
    bn: "খালি পেটে বা উপবাস অবস্থায় রক্ত দেবেন না — আগে স্বাভাবিক পুষ্টিকর খাবার খান ও প্রচুর পানি পান করুন। রমজানে রোজার সময় দান করতে চাইলে কেন্দ্রের সঙ্গে কথা বলে উপযুক্ত সময় (সাধারণত ইফতারের পর) নির্ধারণ করুন।",
  },
  {
    id: "what-to-bring",
    patterns: [
      p(/\b(?:what\s+(?:to|should\s+i)\s+bring|bring|documents?|photo\s+id|identity|nid|passport|medicine\s+list)\b/i, 4),
      p(/কী\s*নিয়ে|কী\s*আনব|পরিচয়পত্র|পরিচয়পত্র|এনআইডি|নিদ/i, 3),
    ],
    priority: 2,
    en: "Bring a photo ID (such as your NID or passport) and a list of any medicines you take. You'll also fill in a short health questionnaire at the centre before donation.",
    bn: "সঙ্গে একটি ছবিসহ পরিচয়পত্র (এনআইডি বা পাসপোর্ট) এবং আপনি যে ওষুধ খান তার তালিকা নিয়ে আসুন। কেন্দ্রে দানের আগে সংক্ষিপ্ত স্বাস্থ্য প্রশ্নাবলীও পূরণ করতে হবে।",
  },
  {
    id: "preparation",
    patterns: [
      p(/\b(?:prepar\w*|before\s+donating|before\s+donation|what\s+(?:should|to)\s+(?:i\s+)?(?:eat|drink)|how\s+to\s+prepare)\b/i, 4),
      p(/\b(?:sleep|healthy\s+meal|water|hydrat\w*|diet|food|eat|drink)\b/i, 2),
      p(/প্রস্তুতি|দানের\s*আগে|খাবার|পানি|ঘুম/i, 3),
    ],
    priority: 1,
    en: `Before donating: sleep well, eat a normal healthy meal, drink plenty of water, avoid alcohol and heavy or fatty food for about 24 hours, and bring a photo ID plus a list of any medicines. Don't donate on an empty stomach. ${FAQ_POINTER}`,
    bn: `দানের আগে: ভালো করে ঘুমান, স্বাভাবিক পুষ্টিকর খাবার খান, প্রচুর পানি পান করুন, প্রায় ২৪ ঘণ্টা মদ ও ভারী/চর্বিযুক্ত খাবার এড়ান এবং ছবিসহ পরিচয়পত্র ও ওষুধের তালিকা সঙ্গে আনুন। খালি পেটে রক্ত দেবেন না। ${FAQ_POINTER}`,
  },

  // ---------------------------------------------------------------------------
  // The donation process
  // ---------------------------------------------------------------------------
  {
    id: "how-long-how-much",
    patterns: [
      p(/\b(?:how\s+long|how\s+much\s+blood|how\s+many\s+ml|ml\s+of\s+blood|units?\s+of\s+blood|pint|duration|minutes?)\b/i, 4),
      p(/কত\s*মিনিট|কত\s*সময়|কত\s*মিলি|কত\s*রক্ত/i, 4),
    ],
    priority: 2,
    en: "The actual blood draw usually takes around 8–12 minutes and collects about 450–500 ml of whole blood. Including registration, the health questionnaire and the screening check, plan for roughly 30–45 minutes at the centre, plus a short rest afterwards.",
    bn: "রক্ত সংগ্রহে সাধারণত ৮–১২ মিনিট সময় লাগে এবং প্রায় ৪৫০–৫০০ মিলি সম্পূর্ণ রক্ত নেওয়া হয়। নিবন্ধন, স্বাস্থ্য প্রশ্নাবলী ও প্রাথমিক পরীক্ষাসহ মোট প্রায় ৩০–৪৫ মিনিট সময় ধরুন, তারপর কিছুক্ষণ বিশ্রামও রাখবেন।",
  },
  {
    id: "pain-safety",
    patterns: [
      p(/\b(?:does\s+it\s+hurt|pain\w*|sore|painful|needle|steril\w*|new\s+needle|safe|safety|risk|infected|infection\s+from|contaminat\w*|blood\s+donation\s+safe)\b/i, 4),
      p(/ব্যথা|কষ্ট|নিরাপদ|নিরাপত্তা|সূঁচ|সুই|সংক্রমণ/i, 3),
    ],
    priority: 2,
    en: "Blood donation is generally safe: trained staff use a new, sterile, single-use needle for every donor, and you are monitored during the draw. You may feel a brief pinch at the start and slight soreness later, but serious reactions are uncommon — tell the staff if you feel dizzy or unwell.",
    bn: "রক্তদান সাধারণত নিরাপদ: প্রশিক্ষিত কর্মী প্রতিটি দাতার জন্য নতুন, জীবাণুমুক্ত, একবার ব্যবহারযোগ্য সূঁচ ব্যবহার করেন এবং দানের সময় আপনাকে পর্যবেক্ষণ করা হয়। শুরুতে সামান্য খোঁচা বা পরে হালকা ব্যথা হতে পারে; মাথা ঘোরা বা অস্বস্তি হলে কর্মীদের জানান।",
  },
  {
    id: "types-of-donation",
    patterns: [
      p(/\b(?:whole\s+blood|platelet\w*|plasma|component\s+donation|double\s+red|apheresis)\b/i, 4),
      p(/প্লেটলেট|প্লাজমা|সম্পূর্ণ\s*রক্ত/i, 3),
    ],
    priority: 2,
    en: "The most common type is whole blood donation (about 450–500 ml). Some centres also collect platelets or plasma using a machine, which takes longer and has different eligibility rules — check with your donation centre.",
    bn: "সবচেয়ে সাধারণ ধরন হলো সম্পূর্ণ রক্তদান (প্রায় ৪৫০–৫০০ মিলি)। কিছু কেন্দ্র যন্ত্রের মাধ্যমে প্লেটলেট বা প্লাজমাও সংগ্রহ করে, যার সময় ও যোগ্যতার নিয়ম ভিন্ন — কেন্দ্রে জিজ্ঞেস করুন।",
  },
  {
    id: "cost-free",
    patterns: [
      p(/\b(?:is\s+(?:blood\s+donation|donating\s+blood|it)\s+free|cost|price|charge|fee|do\s+they\s+pay|get\s+paid|compensat\w*|money\s+for\s+blood|sell\s+blood)\b/i, 4),
      p(/খরচ|ফ্রি|বিনামূল্যে|টাকা\s*পাব|বিক্রি/i, 3),
    ],
    priority: 3,
    en: "Voluntary blood donation is free — you are not charged and you should not be paid for donating blood. Selling blood is not what RoktoChai is for; RoktoChai connects voluntary donors with people who need blood, and its **Give Fund** option is a separate way to support the community financially.",
    bn: "স্বেচ্ছায় রক্তদান বিনামূল্যে — দানের জন্য কোনো ফি দিতে হয় না কিংবা টাকা পাওয়া যায় না। RoktoChai স্বেচ্ছাদাতা ও রক্তপ্রয়োজনীয় মানুষের মধ্যে সংযোগ স্থাপন করে; আলাদাভাবে সাহায্য করতে **Give Fund** দিয়ে ফান্ড দেওয়া যায়।",
  },
  {
    id: "where-to-donate",
    patterns: [
      p(/\b(?:where\s+(?:can|should|do)\s+i\s+(?:donate|give\s+blood)|blood\s+bank|donation\s+cent(?:re|er)|hospital|nearby|nearest|where\s+is\s+(?:the\s+)?nearest| donation\s+camp)\b/i, 4),
      p(/কোথায়\s*দেব|কোথায়\s*রক্ত|ব্লাড\s*ব্যাংক|হাসপাতাল|রক্তদান\s*কেন্দ্র/i, 4),
    ],
    priority: 2,
    en: "You can donate at a licensed hospital blood bank, government blood collection centre, or an authorised donation camp. RoktoChai does not run physical collection centres, but you can use **Donation Requests** to see where someone needs blood or **Contact Us** on the home page to ask about local options.",
    bn: "সরকারি রক্তদান কেন্দ্র, হাসপাতালের ব্লাড ব্যাংক বা অনুমোদিত রক্তদান ক্যাম্পে রক্ত দেওয়া যায়। RoktoChai নিজে রক্ত সংগ্রহ কেন্দ্র পরিচালনা করে না; তবে **Donation Requests**-এ কোথায় রক্ত প্রয়োজন তা দেখতে পারেন বা হোম পেজের **Contact Us** ফর্মে লিখতে পারেন।",
  },
  {
    id: "blood-usage",
    patterns: [
      p(/\b(?:where\s+does\s+my\s+(?:donated\s+)?blood\s+go|what\s+happens\s+to\s+(?:my\s+)?blood|is\s+(?:my\s+)?blood\s+tested|screened|stored|transfus\w*|used\s+for)\b/i, 4),
      p(/রক্ত\s*কোথায়\s*যায়|পরীক্ষা|সংরক্ষণ/i, 3),
    ],
    priority: 3,
    en: "Collected blood is tested for infections, typed, and safely stored by the blood bank until it is matched with a patient who needs a transfusion. Every donation is screened for safety before it can be given to anyone.",
    bn: "সংগৃহীত রক্ত সংক্রমণের পরীক্ষা ও গ্রুপ নির্ধারণ করে ব্লাড ব্যাংকে নিরাপদে সংরক্ষণ করা হয়, পরে প্রয়োজনীয় রোগীর সঙ্গে মিলিয়ে দেওয়া হয়। কাউকে রক্ত দেওয়ার আগে প্রতিটি দানের নিরাপত্তা পরীক্ষা করা হয়।",
  },
  {
    id: "appointment",
    patterns: [
      p(/\b(?:appointment|book\s+a\s+slot|schedule|reserve|walk[-\s]?in|do\s+i\s+need\s+to\s+book)\b/i, 4),
      p(/অ্যাপয়েন্টমেন্ট|সময়\s*নির্ধারণ|বুক/i, 3),
    ],
    priority: 2,
    en: "Booking requirements depend on the hospital or donation centre — some accept walk-ins, while others ask you to book a slot or join a camp. RoktoChai does not schedule physical collection appointments; use the **Contact Us** form on the home page if you need help finding a local centre.",
    bn: "অ্যাপয়েন্টমেন্টের নিয়ম হাসপাতাল বা কেন্দ্রভেদে ভিন্ন — কোথাও সরাসরি যাওয়া যায়, কোথাও সময় নির্ধারণ করতে হয়। RoktoChai রক্ত সংগ্রহের অ্যাপয়েন্টমেন্ট দেয় না; কাছের কেন্দ্র খুঁজতে হোম পেজের **Contact Us** ফর্ম ব্যবহার করুন।",
  },
  {
    id: "process",
    patterns: [
      p(/\b(?:process|procedure|steps|how\s+does\s+(?:blood\s+)?donation\s+work|what\s+happens\s+(?:during|at|when\s+i\s+donate)|during\s+donation)\b/i, 4),
      p(/প্রক্রিয়া|প্রক্রিয়া|কীভাবে\s*রক্তদান|কী\s*হয়|কী\s*হয়/i, 3),
    ],
    priority: 1,
    en: `The donation process is: registration and a short health questionnaire, a health and haemoglobin check, then the blood draw (usually 8–12 minutes, around 450–500 ml), followed by rest and refreshments. ${FAQ_POINTER}`,
    bn: `রক্তদানের ধাপগুলো: নিবন্ধন ও সংক্ষিপ্ত স্বাস্থ্য প্রশ্নাবলী, স্বাস্থ্য ও হিমোগ্লোবিন পরীক্ষা, রক্ত সংগ্রহ (সাধারণত ৮–১২ মিনিট, প্রায় ৪৫০–৫০০ মিলি), তারপর বিশ্রাম ও হালকা খাবার। ${FAQ_POINTER}`,
  },

  // ---------------------------------------------------------------------------
  // Aftercare
  // ---------------------------------------------------------------------------
  {
    id: "activity-after",
    patterns: [
      p(/\b(?:after\s+donating|after\s+donation|exercise|gym|workout|heavy\s+lifting|strenuous|run(?:ning)?|alcohol|drink\s+alcohol|drive|driving|shower|bath|smoke|smoking|work\s+out|when\s+can\s+i)\b/i, 3),
      p(/দানের\s*পরে|ব্যায়াম|ব্যায়াম|জিম|ভারী\s*কাজ|মদ/i, 3),
    ],
    priority: 4,
    en: "For the rest of the day, avoid strenuous exercise, heavy lifting, and alcohol, and drink extra fluids with a healthy snack. Keep the bandage on for a few hours and avoid driving or operating machinery if you feel light-headed.",
    bn: "দানের বাকি দিনে ভারী ব্যায়াম, ওজন তোলা ও মদ এড়িয়ে চলুন এবং বেশি পানি ও পুষ্টিকর হালকা খাবার গ্রহণ করুন। কয়েক ঘণ্টা ব্যান্ডেজ রাখুন এবং মাথা ঘোরা লাগলে গাড়ি চালানো এড়ান।",
  },
  {
    id: "side-effects",
    patterns: [
      p(/\b(?:dizzy|dizziness|faint\w*|bruise\w*|swelling|sore\s+arm|bleeding|nausea|vomit\w*|unwell|reaction|weakness|pain\s+in\s+arm)\b/i, 4),
      p(/চক্কর|মাথা\s*ঘোরা|বেহুঁশ|কালি|ফোলা|রক্ত\s*বের|বমি|অস্বস্তি/i, 3),
    ],
    priority: 5,
    en: "Mild soreness, a small bruise, or brief light-headedness can happen after donation. Rest, drink water, and eat a snack; if bleeding continues, you feel faint, or you remain unwell, contact the donation centre or a healthcare professional right away.",
    bn: "দানের পর হালকা ব্যথা, ছোট কালি বা কিছুক্ষণ মাথা ঘোরা হতে পারে। বিশ্রাম নিন, পানি খান ও হালকা খাবার খান; রক্ত বের হতে থাকলে, বেহুঁশ লাগলে বা অসুস্থতা না কমলে সঙ্গে সঙ্গে কেন্দ্র বা চিকিৎসকের সঙ্গে যোগাযোগ করুন।",
  },
  {
    id: "aftercare",
    patterns: [
      p(/\b(?:aftercare|after\s+donating|after\s+donation|care\s+after|recover\w*|bandage|dressing|rest\s+after|refreshment)\b/i, 4),
      p(/পরবর্তী\s*যত্ন|দানের\s*পরে|ব্যান্ডেজ|বিশ্রাম/i, 3),
    ],
    priority: 1,
    en: `After donating: rest for 10–15 minutes, drink extra fluids, eat a snack, keep the bandage on for a few hours, and avoid strenuous activity and alcohol for the rest of the day. Contact the donation centre if you feel unwell or notice bleeding. ${FAQ_POINTER}`,
    bn: `দানের পর: ১০–১৫ মিনিট বিশ্রাম নিন, বেশি পানি পান করুন, হালকা খাবার খান, কয়েক ঘণ্টা ব্যান্ডেজ রাখুন এবং বাকি দিনে ভারী কাজ ও মদ এড়ান। অসুস্থ বা রক্ত বের হচ্ছে মনে হলে কেন্দ্রে যোগাযোগ করুন। ${FAQ_POINTER}`,
  },

  // ---------------------------------------------------------------------------
  // RoktoChai: what it is, account, requests, donors, roles, funding, help
  // ---------------------------------------------------------------------------
  {
    id: "what-is-roktochai",
    patterns: [
      p(/\b(?:what\s+is\s+roktochai|about\s+roktochai|tell\s+me\s+about\s+(?:roktochai|this\s+site|this\s+website)|who\s+(?:runs|made|owns)|is\s+roktochai\s+(?:real|legit|legitimate|free))\b/i, 4),
      p(/রক্তচাই\s*কী|রক্তচাই\s*বাংলাদেশ|এই\s*সাইট\s*কী/i, 3),
    ],
    priority: 2,
    en: "RoktoChai is a blood-donation platform in Bangladesh that connects voluntary donors with people who need blood. You can browse donation requests, search for donors, register as a donor, post your own request, and support the community with funds.",
    bn: "RoktoChai হলো বাংলাদেশের একটি রক্তদান প্ল্যাটফর্ম, যা স্বেচ্ছাদাতা ও রক্তপ্রয়োজনীয় মানুষের মধ্যে সংযোগ স্থাপন করে। এখানে রক্তের অনুরোধ দেখা, ডোনার খোঁজা, ডোনার হিসেবে নিবন্ধন, নিজের অনুরোধ প্রকাশ এবং ফান্ড দেওয়া যায়।",
  },
  {
    id: "login-password",
    patterns: [
      p(/\b(?:log\s*in|sign\s*in|forgot\s+password|reset\s+password|change\s+password|otp|verify\s+email|email\s+verification|social\s+login|google\s+login|facebook\s+login|can't\s+log\s*in|cannot\s+log\s*in)\b/i, 4),
      p(/লগইন|লগ\s*ইন|পাসওয়ার্ড|পাসওয়ার্ড|ভুলে|ওটিপি/i, 3),
    ],
    priority: 3,
    en: "Click **Login** in the navbar and enter your email and password. RoktoChai currently uses email + password only — email verification, social login, and forgot-password/reset are not available yet, so please keep your password safe.",
    bn: "নেভবারের **Login** বাটনে ক্লিক করে ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন। বর্তমানে শুধু ইমেইল + পাসওয়ার্ড ব্যবহৃত হয়; ইমেইল ভেরিফিকেশন, সোশ্যাল লগইন বা পাসওয়ার্ড রিসেট সুবিধা এখনো নেই।",
  },
  {
    id: "register",
    patterns: [
      p(/\b(?:register|registration|sign\s*-?\s*up|signup|create\s+(?:an?\s+)?account|join\s+as|how\s+to\s+join|become\s+a\s+donor)\b/i, 4),
      p(/রেজিস্টার|নিবন্ধন|অ্যাকাউন্ট\s*তৈরি|ডোনার\s*হতে/i, 3),
    ],
    priority: 2,
    en: "Click **Register** in the navbar, or **Join as a donor** in the home banner. Enter your name, email, avatar, blood group, district, upazila, password and confirm password. New accounts get the donor role and active status automatically.",
    bn: "নেভবারের **Register** বা হোম পেজের **Join as a donor** বাটনে ক্লিক করুন। নাম, ইমেইল, অ্যাভাটার, রক্তের গ্রুপ, জেলা, উপজেলা, পাসওয়ার্ড ও কনফার্ম পাসওয়ার্ড পূরণ করুন। নতুন অ্যাকাউন্ট স্বয়ংক্রিয়ভাবে ডোনার রোল ও সক্রিয় স্ট্যাটাস পায়।",
  },
  {
    id: "create-request",
    patterns: [
      p(/\b(?:create\s+(?:a\s+)?(?:donation\s+)?request|post\s+(?:a\s+)?(?:blood\s+)?request|ask\s+for\s+blood|request\s+blood|need\s+blood\s+for|how\s+do\s+i\s+request)\b/i, 4),
      p(/অনুরোধ\s*তৈরি|রক্তের\s*অনুরোধ\s*দিন|রক্ত\s*চাই/i, 3),
    ],
    priority: 2,
    en: "Open the dashboard sidebar and click **Create Donation Request**. Your name and email are filled in automatically; enter the recipient's name, district, upazila, hospital, full address, blood group, date, time and a message. The request starts as **pending**, and blocked accounts cannot create requests.",
    bn: "ড্যাশবোর্ড সাইডবারে **Create Donation Request** ক্লিক করুন। আপনার নাম ও ইমেইল স্বয়ংক্রিয়ভাবে বসবে; প্রাপকের নাম, জেলা, উপজেলা, হাসপাতাল, পূর্ণ ঠিকানা, রক্তের গ্রুপ, তারিখ, সময় ও বার্তা পূরণ করুন। অনুরোধটি **pending** অবস্থায় শুরু হয় এবং ব্লক করা অ্যাকাউন্ট অনুরোধ তৈরি করতে পারে না।",
  },
  {
    id: "statuses",
    patterns: [
      p(/\b(?:status|statuses|pending|inprogress|in\s+progress|done|cancelled|canceled|what\s+does\s+(?:pending|inprogress|done)\s+mean)\b/i, 3),
      p(/স্ট্যাটাস|অবস্থা|পেন্ডিং/i, 3),
    ],
    priority: 2,
    en: "A request starts as **pending** (waiting for a donor). Once a donor confirms, it becomes **inProgress**, and it can then be marked **done** or **cancelled**. The done and cancel actions are available only while the status is inProgress.",
    bn: "অনুরোধ প্রথমে **pending** (দাতার অপেক্ষায়) থাকে। কোনো দাতা নিশ্চিত করলে **inProgress** হয়, এরপর **done** বা **cancelled** করা যায়। done ও cancel অপশন শুধু inProgress অবস্থায় দেখা যায়।",
  },
  {
    id: "donate-to-request",
    patterns: [
      p(/\b(?:donate\s+to\s+(?:a\s+)?request|confirm\s+(?:the\s+)?donation|respond\s+to\s+a\s+request|how\s+do\s+i\s+donate|i\s+want\s+to\s+donate\s+(?:blood\s+)?(?:to|for)|volunteer\s+to\s+donate)\b/i, 4),
      p(/অনুরোধে\s*রক্ত\s*দেব|ডোনেট\s*করব|রক্ত\s*দান\s*করব/i, 3),
    ],
    priority: 3,
    en: "Click **Donation Requests** in the navbar, open the request you want to help with via **View**, then click **Donate** on its details page (you'll be asked to log in first). Confirming in the modal moves the request from **pending** to **inProgress**.",
    bn: "নেভবারের **Donation Requests**-এ যান, যে অনুরোধে সাহায্য করতে চান সেটি **View** দিয়ে খুলুন, তারপর বিস্তারিত পেজে **Donate** ক্লিক করুন (আগে লগইন করতে হতে পারে)। নিশ্চিত করলে অনুরোধ **pending** থেকে **inProgress** হয়ে যায়।",
  },
  {
    id: "browse-requests",
    patterns: [
      p(/\b(?:donation\s+requests|blood\s+requests|find\s+blood|browse\s+requests|see\s+(?:all\s+)?requests|where\s+(?:can|do)\s+i\s+(?:find|see)\s+(?:blood|requests)|urgent\s+blood|someone\s+needs\s+blood)\b/i, 4),
      p(/রক্তের\s*অনুরোধ|রক্ত\s*খুঁজ|অনুরোধ\s*দেখ/i, 3),
    ],
    priority: 2,
    en: "Click **Donation Requests** in the navbar to browse pending requests. Each entry shows the recipient, location, blood group, date and time, with a blood-group filter and a **View** button for full details (details are private, so you'll be asked to log in).",
    bn: "নেভবারের **Donation Requests** ক্লিক করে চলমাপ্রার্থী অনুরোধগুলো দেখুন। প্রতিটিতে প্রাপক, অবস্থান, রক্তের গ্রুপ, তারিখ ও সময় দেখা যায়; গ্রুপ অনুযায়ী ফিল্টার ও বিস্তারিতের জন্য **View** বাটন আছে (বিস্তারিত দেখতে লগইন লাগবে)।",
  },
  {
    id: "search-donors",
    patterns: [
      p(/\b(?:search\s+(?:for\s+)?donors?|find\s+(?:a\s+|an?\s+)?donors?|donor\s+search|donor\s+list|look\s+for\s+a\s+donor)\b/i, 4),
      p(/ডোনার\s*খোঁজ|ডোনার\s*সার্চ|ডোনার\s*তালিকা/i, 3),
    ],
    priority: 2,
    en: "Click **Search Donors** in the home banner, choose a blood group, district and upazila, then click **Search**. No donor data is shown before you search; results appear below the form.",
    bn: "হোম ব্যানারের **Search Donors** ক্লিক করুন, রক্তের গ্রুপ, জেলা ও উপজেলা নির্বাচন করে **Search** চাপুন। অনুসন্ধানের আগে কোনো ডোনার তথ্য দেখা যায় না; ফলাফল ফর্মের নিচে আসে।",
  },
  {
    id: "edit-delete-request",
    patterns: [
      p(/\b(?:edit\s+(?:my|a|the)?\s*request|delete\s+(?:my|a|the)?\s*request|cancel\s+(?:my|a|the)?\s*request|change\s+request)\b/i, 4),
      p(/অনুরোধ\s*সম্পাদনা|অনুরোধ\s*মুছে|অনুরোধ\s*বাতিল/i, 3),
    ],
    priority: 3,
    en: "Use the edit or delete actions in **My Donation Requests** or on the dashboard home. Donors can edit or delete only their own **pending** requests; admins can edit any pending request.",
    bn: "**My Donation Requests** বা ড্যাশবোর্ড হোমের সম্পাদনা/মুছে ফেলার বাটন ব্যবহার করুন। ডোনার শুধু নিজের **pending** অনুরোধ সম্পাদনা বা মুছতে পারেন; অ্যাডমিন যেকোনো pending অনুরোধ সম্পাদনা করতে পারেন।",
  },
  {
    id: "profile",
    patterns: [
      p(/\b(?:my\s+profile|edit\s+profile|update\s+profile|change\s+(?:my\s+)?(?:email|blood\s+group|district|upazila|name|avatar|photo)|avatar)\b/i, 4),
      p(/প্রোফাইল|ইমেইল\s*বদলান|পরিবর্তন/i, 3),
    ],
    priority: 2,
    en: "Open the dashboard sidebar and click **My Profile**, then use the edit toggle to update your name, avatar, district, upazila and blood group. Your email can never be changed.",
    bn: "ড্যাশবোর্ড সাইডবারে **My Profile** ক্লিক করে এডিট টগল দিয়ে নাম, অ্যাভাটার, জেলা, উপজেলা ও রক্তের গ্রুপ বদলান। ইমেইল কখনো পরিবর্তন করা যায় না।",
  },
  {
    id: "roles",
    patterns: [
      p(/\b(?:role|roles|volunteer|admin|administrator|permission|permissions|become\s+(?:an?\s+)?(?:admin|volunteer)|promote)\b/i, 3),
      p(/রোল|ভূমিকা|অ্যাডমিন|ভলান্টিয়ার/i, 3),
    ],
    priority: 2,
    en: "RoktoChai has three roles: **donor** (default — manage your own profile and requests, browse and donate), **volunteer** (view and filter all donation requests and update status), and **admin** (everything, including user management, stats and charts). Only an admin can change someone's role, from **All Users** in the dashboard.",
    bn: "RoktoChai-এ তিনটি রোল আছে: **donor** (ডিফল্ট — নিজের প্রোফাইল ও অনুরোধ পরিচালনা, দান), **volunteer** (সব অনুরোধ দেখা ও স্ট্যাটাস বদলানো) এবং **admin** (ইউজার ব্যবস্থাপনা, পরিসংখ্যানসহ সব কিছু)। রোল শুধু অ্যাডমিন ড্যাশবোর্ডের **All Users** থেকে বদলাতে পারেন।",
  },
  {
    id: "blocked-account",
    patterns: [
      p(/\b(?:block\w*|unblock\w*|ban(?:ned)?|suspend\w*|deactivat\w*|why\s+can'?t\s+i\s+create)\b/i, 4),
      p(/ব্লক|ব্যান|নিষিদ্ধ/i, 3),
    ],
    priority: 2,
    en: "Blocked accounts cannot create donation requests, but they can still browse requests and give funds. An admin can unblock an account from **All Users** in the dashboard; use the **Contact Us** form on the home page if you think your account was blocked by mistake.",
    bn: "ব্লক করা অ্যাকাউন্ট রক্তের অনুরোধ তৈরি করতে পারে না, তবে অনুরোধ দেখা ও ফান্ড দেওয়া যায়। অ্যাডমিন ড্যাশবোর্ডের **All Users** থেকে আনব্লক করতে পারেন; ভুল করে ব্লক হয়েছে মনে হলে হোম পেজের **Contact Us** ফর্মে লিখুন।",
  },
  {
    id: "funding",
    patterns: [
      p(/\b(?:fund|funds|funding|give\s+fund|donate\s+money|money|payment|pay|stripe|checkout|bdt|taka|৳|contribut\w*|total\s+funds|contributor|refund|receipt)\b/i, 3),
      p(/ফান্ড|টাকা\s*দান|অর্থ|\s*৳|পেমেন্ট/i, 3),
    ],
    priority: 2,
    en: "To give funds on RoktoChai, log in, click **Funding** in the navbar, then click **Give Fund**. Enter an amount in BDT (৳) and complete payment through Stripe Checkout. The Funding page shows the contributor table and total funds; any signed-in user can give funds, even a blocked account.",
    bn: "RoktoChai-এ ফান্ড দিতে লগইন করে নেভবারের **Funding** ও তারপর **Give Fund** ক্লিক করুন। BDT (৳)-এ পরিমাণ লিখে Stripe Checkout-এ পেমেন্ট সম্পন্ন করুন। ফান্ডিং পেজে দাতার তালিকা ও মোট ফান্ড দেখা যায়; যেকোনো লগইন করা অ্যাকাউন্ট ফান্ড দিতে পারে।",
  },
  {
    id: "live-data",
    patterns: [
      p(/\b(?:how\s+many\s+(?:donors?|requests?|users?|funds?)|total\s+(?:donors?|requests?|funding)|current\s+(?:requests?|donors?)|available\s+(?:blood|donors?)\s+(?:right\s+)?now|show\s+me\s+(?:all\s+)?(?:donors?|requests?)|list\s+(?:the\s+)?donors?)\b/i, 4),
      p(/কতজন\s*ডোনার|কতটি\s*অনুরোধ|মোট\s*ফান্ড|এখন\s*কী\s*আছে/i, 3),
    ],
    priority: 4,
    en: "I don't have access to live data such as current donor lists, exact request counts, or live blood availability. Please check **Donation Requests** in the navbar or use **Search Donors** in the home banner for up-to-date information.",
    bn: "বর্তমান ডোনার তালিকা, অনুরোধের সংখ্যা বা সরাসরি রক্তের প্রাপ্যতার মতো লাইভ তথ্য আমার কাছে নেই। সর্বশেষ তথ্যের জন্য নেভবারের **Donation Requests** বা হোম ব্যানারের **Search Donors** ব্যবহার করুন।",
  },
  {
    id: "privacy",
    patterns: [
      p(/\b(?:privacy|private|personal\s+(?:data|info\w*)|who\s+can\s+see|my\s+(?:email|phone|contact)|data\s+safe|secure\s+data)\b/i, 3),
      p(/গোপনীয়তা|গোপনীয়তা|ব্যক্তিগত\s*তথ্য|তথ্য\s*নিরাপদ/i, 3),
    ],
    priority: 2,
    en: "Your account email is private and can never be changed after registration. Donor search only shows results after someone chooses a blood group, district and upazila, and request details require logging in. For questions about how your data is handled, use the **Contact Us** form on the home page.",
    bn: "আপনার অ্যাকাউন্টের ইমেইল ব্যক্তিগত এবং নিবন্ধনের পর পরিবর্তন করা যায় না। ডোনার সার্চে গ্রুপ, জেলা ও উপজেলা বেছে নেওয়ার পরেই ফলাফল দেখা যায় এবং অনুরোধের বিস্তারিত দেখতে লগইন লাগে। তথ্য সম্পর্কে আরও জানতে হোম পেজের **Contact Us** ফর্ম ব্যবহার করুন।",
  },
  {
    id: "faq-help",
    patterns: [
      p(/\b(?:faqs?|frequently\s+asked|help\s+center|help\s+centre|contact\s+us|support|helpline|hotline|phone\s+number|contact\s+number|emergency|ambulance|still\s+need\s+help|get\s+help)\b/i, 4),
      p(/সাহায্য|যোগাযোগ|হেল্পলাইন|ফোন\s*নম্বর|জরুরি|প্রশ্নোত্তর/i, 3),
    ],
    priority: 1,
    en: "You can find the FAQs by clicking the **FAQs** link in the footer of any page (under Explore). For anything else, use the **Contact Us** form on the home page or ask me here. I don't have a live phone number or emergency service to share.",
    bn: "যেকোনো পেজের নিচের ফুটারে (Explore-এর নিচে) **FAQs** লিংক ক্লিক করে সাধারণ প্রশ্নের উত্তর পেতে পারেন। অন্য সাহায্যের জন্য হোম পেজের **Contact Us** ফর্ম ব্যবহার করুন বা আমাকে জিজ্ঞেস করুন। আমার কাছে কোনো লাইভ ফোন নম্বর বা জরুরি সেবার তথ্য নেই।",
  },
  {
    id: "medical-advice",
    patterns: [
      p(/\b(?:is\s+(?:this|your)\s+(?:advice|information)\s+medical\s+advice|medical\s+advice|doctor|consult|definitive\s+answer)\b/i, 3),
      p(/চিকিৎসা\s*পরামর্শ|ডাক্তার/i, 3),
    ],
    priority: 2,
    en: "No — the assistant gives general information only, not medical advice or a diagnosis. Always consult a qualified healthcare professional and the donation centre's screening team for personal medical advice and a final eligibility decision.",
    bn: "না — অ্যাসিস্ট্যান্ট শুধু সাধারণ তথ্য দেয়, চিকিৎসা পরামর্শ বা রোগ নির্ণয় নয়। ব্যক্তিগত চিকিৎসা পরামর্শ ও চূড়ান্ত যোগ্যতার সিদ্ধান্তের জন্য যোগ্য চিকিৎসক ও রক্তদান কেন্দ্রের স্ক্রিনিং দলের সঙ্গে কথা বলুন।",
  },
  {
    id: "greeting",
    patterns: [
      p(/^(?:hi|hello|hey|assalamu\s*alaikum| salam|good\s+(?:morning|afternoon|evening)|yo|আসসালামু\s*আলাইকুম|হ্যালো|নমস্কার)[\s!.,?]*$/i, 5),
    ],
    priority: 5,
    en: "Hi! I'm the RoktoChai AI Assistant. Ask me about donor eligibility, preparing to donate, the donation process, aftercare, or how to use RoktoChai (registration, donation requests, donor search and funding).",
    bn: "হ্যালো! আমি RoktoChai AI অ্যাসিস্ট্যান্ট। দাতার যোগ্যতা, দানের প্রস্তুতি, রক্তদান প্রক্রিয়া, পরবর্তী যত্ন কিংবা RoktoChai ব্যবহার (নিবন্ধন, অনুরোধ, ডোনার সার্চ ও ফান্ডিং) সম্পর্কে জিজ্ঞেস করুন।",
  },
  {
    id: "thanks",
    patterns: [
      p(/^(?:thanks?|thank\s+you|thx|bye|goodbye|see\s+you|ok(?:ay)?|got\s+it|ধন্যবাদ|আলহামদুলিল্লাহ|বাই)[\s!.,?]*$/i, 5),
    ],
    priority: 5,
    en: "You're welcome! If you have any other question about donating blood or using RoktoChai, just ask. The **FAQs** link in the footer and the **Contact Us** form on the home page are also there to help.",
    bn: "স্বাগতম! রক্তদান বা RoktoChai ব্যবহার সম্পর্কে আর কোনো প্রশ্ন থাকলে জিজ্ঞেস করুন। ফুটারের **FAQs** লিংক ও হোম পেজের **Contact Us** ফর্মও সাহায্য করবে।",
  },
]

// Broad safety net: any blood-donation question should get useful guidance
// instead of the generic "I don't have a specific answer" refusal.
const BROAD_DOMAIN = /blood|donat|donor|rokto|haemoglobin|hemoglobin|transfus|hospital|request|fund|eligib|রক্ত|ডোনার|রক্তচাই|দান/i

const BROAD_DOMAIN_ANSWER_EN = `Here's a quick overview: healthy adults (usually 18–65, above about 45–50 kg) can donate, subject to screening at the donation centre. Before donating, sleep well, eat a healthy meal, drink water, avoid alcohol/fatty food for 24 hours and bring a photo ID; the draw takes about 8–12 minutes (450–500 ml). Afterwards, rest 10–15 minutes, drink fluids, eat a snack and avoid strenuous activity or alcohol for the rest of the day. On RoktoChai you can register, browse or post donation requests, search donors and give funds. ${FAQ_POINTER}`

const BROAD_DOMAIN_ANSWER_BN = `সংক্ষিপ্ত তথ্য: সুস্থ প্রাপ্তবয়স্করা (সাধারণত ১৮–৬৫ বছর, প্রায় ৪৫–৫০ কেজির বেশি ওজন) রক্ত দিতে পারেন, তবে কেন্দ্রের স্ক্রিনিংই চূড়ান্ত। দানের আগে ঘুমিয়ে নিন, স্বাভাবিক খাবার খান, পানি পান করুন, ২৪ ঘণ্টা মদ/চর্বিযুক্ত খাবার এড়ান ও পরিচয়পত্র আনুন; রক্ত সংগ্রহে প্রায় ৮–১২ মিনিট লাগে (৪৫০–৫০০ মিলি)। দানের পর ১০–১৫ মিনিট বিশ্রাম, বেশি পানি ও হালকা খাবার নিন এবং বাকি দিন ভারী কাজ এড়ান। RoktoChai-এ নিবন্ধন, অনুরোধ দেখা/তৈরি, ডোনার সার্চ ও ফান্ড দেওয়া যায়। ${FAQ_POINTER}`

function toAsciiDigits(text: string): string {
  const bnDigits = "০১২৩৪৫৬৭৮৯"
  return text.replace(/[০-৯]/g, (d) => String(bnDigits.indexOf(d)))
}

function firstValidNumber(
  text: string,
  patterns: RegExp[],
  min: number,
  max: number
): number | null {
  for (const re of patterns) {
    const match = text.match(re)
    if (match) {
      const value = Number(match[1])
      if (value >= min && value <= max) return value
    }
  }
  return null
}

function extractAge(text: string): number | null {
  return firstValidNumber(
    toAsciiDigits(text),
    [
      /\b(\d{1,3})\s*(?:years?\s*old|yrs?\s*old|y\.?o\.?|years?|yrs?)\b/i,
      /(\d{1,3})\s*বছর/,
      /\bi(?:'m|\s+am)\s*(\d{1,3})\b/i,
      /\bage\s*(?:is|:|=)?\s*(\d{1,3})\b/i,
      /\b(?:a|an)\s*(\d{1,3})[\s-]*(?:year|yr)\s*old\b/i,
    ],
    1,
    120
  )
}

function extractWeight(text: string): number | null {
  return firstValidNumber(
    toAsciiDigits(text),
    [
      /\b(\d{2,3})\s*(?:kg|kgs|kilograms?)\b/i,
      /(\d{2,3})\s*কেজি/,
      /\bweigh(?:s|ing)?\s*(?:about|around|only)?\s*(\d{2,3})\b/i,
    ],
    20,
    300
  )
}

// Personalized answers for "I am 15 years old, can I donate blood?" and similar.
function getPersonalEligibilityReply(
  message: string,
  isBengali: boolean
): string | null {
  const asksAboutDonating =
    /donat|eligib|qualif|blood|can\s+i|am\s+i|যোগ্যতা|রক্ত|দিতে\s*পারব/i.test(message)
  if (!asksAboutDonating) return null

  const age = extractAge(message)
  const weight = extractWeight(message)
  if (age === null && weight === null) return null

  const disclaimer =
    "The donation centre makes the final decision after screening, so please consult a healthcare professional for personal medical advice."
  const disclaimerBn =
    "চূড়ান্ত সিদ্ধান্ত রক্তদান কেন্দ্র স্ক্রিনিংয়ের পর নেবে, তাই ব্যক্তিগত চিকিৎসা পরামর্শের জন্য যোগ্য চিকিৎসকের সঙ্গে পরামর্শ করুন।"

  if (age !== null && age < 18) {
    return isBengali
      ? `${age} বছর বয়সে আপনি এখন রক্ত দিতে পারবেন না — সাধারণত রক্তদানের ন্যূনতম বয়স ১৮ বছর। ১৮ বছর পূর্ণ হয়ে অন্যান্য যোগ্যতা (ওজন, সুস্থতা, হিমোগ্লোবিন) পূরণ করলে RoktoChai-এ ডোনার হিসেবে নিবন্ধন করতে পারবেন। এর মধ্যে যোগ্য ডোনারদের সঙ্গে রক্তের অনুরোধ শেয়ার করে বা ফান্ড দিয়ে সাহায্য করতে পারেন। ${disclaimerBn}`
      : `No — at ${age}, you're below the usual minimum age of 18 to donate blood, so you can't donate yet. Once you turn 18 and meet the other criteria (minimum weight, good health and acceptable haemoglobin), you can register as a donor on RoktoChai. In the meantime, you can help by sharing donation requests with eligible adults or supporting the community with funds. ${disclaimer}`
  }

  if (age !== null && age > 65) {
    return isBengali
      ? `${age} বছর বয়স সাধারণত নির্ধারিত ঊর্ধ্বসীমা (প্রায় ৬৫ বছর) ছাড়িয়ে যায়, তবে কিছু কেন্দ্র চিকিৎসকের অনুমতিতে ৭০ বছর পর্যন্ত দান অনুমোদন করে। অন্যান্য স্বাস্থ্য শর্তও পূরণ হতে হয়। ${disclaimerBn}`
      : `At ${age}, you're above the usual upper age limit of around 65 for blood donation, though some centres may accept donors up to 70 with medical approval. Other health criteria also apply. ${disclaimer}`
  }

  if (weight !== null && weight < 45) {
    return isBengali
      ? `${weight} কেজি ওজন সাধারণত রক্তদানের ন্যূনতম ওজনের (প্রায় ৪৫–৫০ কেজি) কম, তাই আপনাকে এখন দান করতে দেওয়া হতে পারে না। বয়স ও অন্যান্য স্বাস্থ্য শর্তাও বিবেচনা করা হয়। ${disclaimerBn}`
      : `At ${weight} kg, you're likely below the usual minimum weight of about 45–50 kg needed to donate blood, so you may be asked to wait. Your age and overall health are checked too. ${disclaimer}`
  }

  const details: string[] = []
  if (age !== null) details.push(`age ${age} is within the usual 18–65 range`)
  if (weight !== null) details.push(`weight ${weight} kg is above the usual minimum of 45–50 kg`)

  return isBengali
    ? `আপনার তথ্য অনুযায়ী (${details.join(", ")}) সাধারণ যোগ্যতার মধ্যে আছেন, তবে জ্বর বা সংক্রমণ না থাকা, হিমোগ্লোবিন ঠিক থাকা, গর্ভাবস্থা/স্তন্যদান না হওয়া ও আগের দানের ব্যবধান পূরণ হওয়াও জরুরি। ${disclaimerBn}`
    : `Based on what you shared (${details.join(" and ")}), you're within the general age and weight range for donating. You'll also need to be free from fever or infection, have acceptable haemoglobin, and respect the minimum gap since any previous donation. ${disclaimer}`
}

function scoreEntry(entry: KnowledgeEntry, message: string): number {
  let score = entry.priority ?? 0
  let matched = false
  for (const pattern of entry.patterns) {
    if (pattern.re.test(message)) {
      score += pattern.weight
      matched = true
    }
  }
  return matched ? score : -1
}

function rankEntries(message: string): { entry: KnowledgeEntry; score: number }[] {
  return CHAT_KNOWLEDGE.map((entry) => ({
    entry,
    score: scoreEntry(entry, message),
  }))
    .filter((candidate) => candidate.score > 0)
    .sort((a, b) => b.score - a.score)
}

/**
 * High-confidence, history-independent answer for the basic questions visitors
 * ask most often. Returning this directly keeps common answers instant and
 * accurate even when the AI model is slow, rate-limited or unavailable.
 * Ambiguous or short conversational replies return null so the LLM handles
 * them with conversation history.
 */
export function getQuickReply(message: string): string | null {
  const trimmed = message.trim()
  const isBengali = /[\u0980-\u09FF]/.test(trimmed)

  const personal = getPersonalEligibilityReply(trimmed, isBengali)
  if (personal) return personal

  // Short elliptical replies ("yes", "A+", "Dhaka", "tomorrow") need history.
  if (trimmed.split(/\s+/).length <= 2) return null

  const ranked = rankEntries(trimmed)
  const top = ranked[0]
  if (!top || top.score < 5) return null
  // If two different intents score almost equally, let the LLM disambiguate.
  if (ranked[1] && top.score - ranked[1].score <= 1) return null

  return (isBengali && top.entry.bn) || top.entry.en
}

/**
 * Full curated answer engine used when the AI model is unavailable. Unlike
 * getQuickReply, this always returns the best available guidance; any
 * blood-donation or RoktoChai question gets a real answer instead of a refusal.
 */
export function getKnowledgeReply(message: string): string {
  const isBengali = /[\u0980-\u09FF]/.test(message)

  const personal = getPersonalEligibilityReply(message, isBengali)
  if (personal) return personal

  const top = rankEntries(message)[0]
  if (top) return (isBengali && top.entry.bn) || top.entry.en

  // Domain guard: never refuse a blood-donation or RoktoChai question with the
  // generic "I don't have a specific answer" reply.
  if (BROAD_DOMAIN.test(message)) {
    return isBengali ? BROAD_DOMAIN_ANSWER_BN : BROAD_DOMAIN_ANSWER_EN
  }

  return isBengali ? GENERIC_HELP_BN : GENERIC_HELP_EN
}
