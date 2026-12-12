// Candidates roster with background, dialogue inquiries, and clue associations
export const CANDIDATES = [
  {
    id: "ese",
    name: "Mama Ese Okiemute",
    role: "Nigerian Federal Director",
    shirt: "#7f1d1d",
    skin: "#8a5a35",
    side: -1,
    row: 0,
    intro: "You watch us like we are the answer. Perhaps we are, small one.",
    questions: [
      {
        q: "What do you think the question really is?",
        a: "Power always asks the same question: who will kneel first. This paper is no different.",
        clue: "ese_power",
      },
      {
        q: "Did anyone leave their desk before I woke?",
        a: "The Ghanaian. Kofi wandered near the terminal when he thought no one watched. Curious, for a man who claims he never touches machines.",
        clue: "ese_kofi",
      },
    ],
  },
  {
    id: "kofi",
    name: "Kofi Mensah",
    role: "Ghanaian Strategist",
    shirt: "#1e3a5c",
    skin: "#6b4226",
    side: -1,
    row: 1,
    intro: "Strategy is knowing which battles are already lost. This one, perhaps.",
    questions: [
      {
        q: "Were you near the terminal earlier?",
        a: "I was. I do not touch machines, as a rule — but I wanted to see what Mama Ese Okiemute was really doing there first.",
        clue: "kofi_denies",
      },
      {
        q: "What's your theory about the blank paper?",
        a: "A blank page tests what you write on it yourself, not what's given. That's the whole design, I'd wager.",
        clue: "kofi_theory",
      },
    ],
  },
  {
    id: "naliaka",
    name: "Dr. Naliaka Wekesa",
    role: "Kenyan Risk Analyst",
    shirt: "#3f2d5c",
    skin: "#5c3a24",
    side: -1,
    row: 2,
    intro: "Risk is just fear with a spreadsheet. I've modeled this room seven ways already.",
    questions: [
      {
        q: "Have you found any hidden markings on your paper?",
        a: "Hold it to the ceiling light — there's a faint watermark. A number, I think. 4-1-7.",
        clue: "naliaka_code",
      },
      {
        q: "Who do you suspect is not a real candidate?",
        a: "Chief Obi asks too many questions about the observers behind that glass. A true candidate wouldn't care who's watching.",
        clue: "naliaka_obi",
      },
    ],
  },
  {
    id: "thandeka",
    name: "Thandeka Maseko",
    role: "SA Behavioral Strategist",
    shirt: "#22543d",
    skin: "#4a2e1c",
    side: -1,
    row: 3,
    intro: "Everyone in this room is performing for someone. Even you, Candidate 13.",
    questions: [
      {
        q: "What have you observed about the others?",
        a: "Fatou takes notes no one asked for. Dawit hasn't blinked at the clock once — he already knows the time doesn't matter.",
        clue: "thandeka_fatou",
      },
      {
        q: "Do you think the exam is really about the paper?",
        a: "No. It's about who breaks the silence first. Silence is the real exam question.",
        clue: "thandeka_silence",
      },
    ],
  },
  {
    id: "dawit",
    name: "Dawit Bekele",
    role: "Ethiopian Infrastructure Specialist",
    shirt: "#5c3a1e",
    skin: "#3f2a1a",
    side: 1,
    row: 0,
    intro: "I built bridges that outlived their engineers. This room will not outlast its own lie.",
    questions: [
      {
        q: "Why doesn't the countdown worry you?",
        a: "Because I disconnected the override breaker's failsafe an hour ago. This clock is decorative now — the room can't lock us in past its own limit.",
        clue: "dawit_override",
      },
      {
        q: "Do you know what's inside the evidence cabinet?",
        a: "Files on every one of us, sealed the night before. I heard the lock code muttered by a guard: it matched a date, not a name.",
        clue: "dawit_cabinet",
      },
    ],
  },
  {
    id: "uwase",
    name: "Uwase Niyonzima",
    role: "Rwandan Tech Entrepreneur",
    shirt: "#1a1a2e",
    skin: "#5c3a24",
    side: 1,
    row: 1,
    intro: "I've pitched to harder rooms than this one. Investors, at least, admit what they want.",
    questions: [
      {
        q: "Have you tried the security terminal?",
        a: "Yes — it wanted a passcode. I only got as far as reading a log titled 'CANDIDATE 13 — PRIOR SESSION.' There have been others before you.",
        clue: "uwase_priorsession",
      },
      {
        q: "What do you make of the water dispenser?",
        a: "There's a note taped behind it. Didn't dare pull it out — Mama Ese Okiemute was watching me.",
        clue: "uwase_note",
      },
    ],
  },
  {
    id: "fatou",
    name: "Fatou Ndiaye",
    role: "Senegalese Researcher",
    shirt: "#7c4a1e",
    skin: "#3a2415",
    side: 1,
    row: 2,
    intro: "I document everything. It's the only defense against a room built to gaslight you.",
    questions: [
      {
        q: "What have you documented so far?",
        a: "Eight candidates, one countdown, and exactly one exit — which has not opened since we entered. Draw your own conclusion.",
        clue: "fatou_exit",
      },
      {
        q: "Do you trust Chief Obi?",
        a: "He introduced himself twice, with two slightly different titles. Small thing. I wrote it down anyway.",
        clue: "fatou_obi",
      },
    ],
  },
  {
    id: "obi",
    name: "KARIM EL-MASRY",
    role: "Egyptian/Nigerian Investor",
    shirt: "#3a2a12",
    skin: "#4a2e1c",
    side: 1,
    row: 3,
    intro: "Ah — Candidate 13. Or should I say... the only one they told to arrive last.",
    questions: [
      {
        q: "Why were you told to arrive last?",
        a: "I wasn't asking about you — I was told nothing. I misspoke. Forget it.",
        clue: "obi_slip",
      },
      {
        q: "What is your honest read on this exam?",
        a: "There is no exam. There is a decision already made, and a room built to make you believe you made it.",
        clue: "obi_truth",
      },
    ],
  },
]
