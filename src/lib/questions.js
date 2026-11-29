// Reflection questions shown on the wait page.
//
//   kind "text":   free-form answer (at least MIN_ANSWER_LENGTH characters)
//   kind "choice": pick one option; an option may lead to a follow-up question
//
// "{site}" in a question is replaced with the site's domain.

export const MIN_ANSWER_LENGTH = 3;

const WHY = {
  id: "why",
  kind: "text",
  text: "Why are you opening {site} right now?",
  placeholder: "Be honest with yourself…",
};

const GOALS = {
  id: "goals",
  kind: "choice",
  text: "Have you finished what you decided to do today?",
  choices: [
    { label: "Yes, all done" },
    {
      label: "Not yet",
      followUp: {
        id: "next-step",
        kind: "text",
        text: "What's the very next small step on it?",
        placeholder: "Something you could start in 2 minutes…",
      },
    },
    {
      label: "I didn't decide anything",
      followUp: {
        id: "one-thing",
        kind: "text",
        text: "What's one thing that would make today feel worthwhile?",
      },
    },
  ],
};

const PLANS = {
  id: "plans",
  kind: "text",
  text: "What are your plans for the rest of today now?",
};

// One of these is added per visit, so the questions don't become autopilot too.
const ROTATING = [
  {
    id: "feeling",
    kind: "choice",
    text: "What are you feeling right now?",
    choices: [
      { label: "Bored", followUp: { id: "bored", kind: "text", text: "What's something more interesting than scrolling you could do for 10 minutes?" } },
      { label: "Tired", followUp: { id: "tired", kind: "text", text: "Would rest, water or a short walk help more than {site}?" } },
      { label: "Stressed or anxious", followUp: { id: "stressed", kind: "text", text: "What's weighing on you? Naming it helps." } },
      { label: "Avoiding something", followUp: { id: "avoiding", kind: "text", text: "What are you avoiding, and what would make it easier to start?" } },
      { label: "I've earned a real break" },
    ],
  },
  { id: "later", kind: "text", text: "How do you want to feel an hour from now?" },
  { id: "instead", kind: "text", text: "What could you do in the next 10 minutes instead?" },
  { id: "how-long", kind: "text", text: "If you continue, how long will you actually stay, and what will you do after?" },
  { id: "tomorrow", kind: "text", text: "Will this matter to you tomorrow? Why or why not?" },
  { id: "future-self", kind: "text", text: "What would your future self thank you for doing right now?" },
  { id: "visit-goal", kind: "text", text: "What's one thing you want to find on {site}?" },
  { id: "good-break", kind: "text", text: "What would make this a good break for you?" },
  { id: "closing-cue", kind: "text", text: "How will you know when it's time to close this tab?" },
];

// The questions for one visit: the three core ones plus one rotating question.
export function pickQuestions(random = Math.random) {
  const extra = ROTATING[Math.floor(random() * ROTATING.length)];
  return [WHY, GOALS, extra, PLANS];
}

export function fillSite(text, domain) {
  return text.replaceAll("{site}", domain);
}
