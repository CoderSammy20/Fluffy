// Fluffy Website – kleine Interaktionen
document.getElementById("year").textContent = new Date().getFullYear();

const messages = [
  "🦈 *schnurrt wie ein Hai*",
  "🦈 Danke! Jetzt bin ich noch fluffiger.",
  "🦈 Vorsicht, ich beiße nur in Browser-Spiele.",
  "🦈 Samuel hat mich gestreichelt, ich bin glücklich.",
  "🦈 Grube > Haus. Für immer.",
];

let clicks = 0;
const button = document.getElementById("sharkButton");
const message = document.getElementById("sharkMessage");

button.addEventListener("click", () => {
  message.textContent = messages[clicks % messages.length];
  clicks += 1;
  if (clicks === 10) {
    message.textContent = "🏆 10x gestreichelt! Du bist offiziell Hai-Freund.";
  }
});
