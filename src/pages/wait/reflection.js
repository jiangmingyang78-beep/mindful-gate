// Step-by-step reflection questions. One question at a time; choices may add
// a follow-up question. When everything is answered, shows the answers back.

import { h } from "../shared/dom.js";
import { MIN_ANSWER_LENGTH, fillSite } from "../../lib/questions.js";

// onComplete(answers) — answers: [{ id, question, answer }]
export function startReflection(container, questions, { domain, onComplete }) {
  const queue = [...questions];
  const answers = [];
  let total = queue.length;

  function showNext() {
    const question = queue.shift();
    if (!question) {
      showSummary();
      onComplete(answers);
      return;
    }
    const text = fillSite(question.text, domain);
    container.replaceChildren(
      h("p", { class: "step" }, `Question ${answers.length + 1} of ${total}`),
      h("p", { class: "question" }, text),
      question.kind === "choice" ? choiceInput(question, text) : textInput(question, text)
    );
    container.querySelector("textarea, button")?.focus();
  }

  function record(question, text, answer, followUp) {
    answers.push({ id: question.id, question: text, answer });
    if (followUp) {
      queue.unshift(followUp);
      total++;
    }
    showNext();
  }

  function textInput(question, text) {
    const area = h("textarea", {
      rows: 3,
      maxLength: 1000,
      placeholder: question.placeholder ?? "Type your answer…",
    });
    const next = h("button", { type: "submit", class: "primary", disabled: true }, "Next");
    const isLongEnough = () => area.value.trim().length >= MIN_ANSWER_LENGTH;

    const form = h("form", {
      class: "answer",
      onsubmit: (event) => {
        event.preventDefault();
        if (isLongEnough()) record(question, text, area.value.trim());
      },
    },
      area,
      h("div", { class: "answer-actions" },
        h("span", { class: "muted small" }, "Enter to continue · Shift+Enter for a new line"),
        next));

    area.addEventListener("input", () => { next.disabled = !isLongEnough(); });
    area.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        form.requestSubmit();
      }
    });
    return form;
  }

  function choiceInput(question, text) {
    return h("div", { class: "choices" },
      question.choices.map((choice) =>
        h("button", { type: "button", onclick: () => record(question, text, choice.label, choice.followUp) },
          choice.label)));
  }

  function showSummary() {
    container.replaceChildren(
      h("p", { class: "step" }, "What you told yourself"),
      h("dl", { class: "summary" },
        answers.flatMap((a) => [h("dt", {}, a.question), h("dd", {}, a.answer)])));
  }

  showNext();
}
