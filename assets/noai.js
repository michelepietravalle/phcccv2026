async function noAiStart() {
  const nick = currentNick && currentNick();
  const out = document.getElementById("noaiOut");
  if (!nick) {
    out.textContent = "Prima scegli un nick.";
    out.className = "bad";
    return;
  }
  const r = await fetch("api/level13.php?action=start&nick=" + encodeURIComponent(nick) + "&cb=" + Date.now(), { credentials: "same-origin" });
  const j = await r.json();
  window.noAiChallenge = j;

  if (!j.ok) {
    out.textContent = JSON.stringify(j, null, 2);
    out.className = "bad";
    return;
  }

  let grid = j.grid.map(row => row.join(" ")).join("\n");
  let coords = j.coords.map(c => "(" + c[0] + "," + c[1] + ")").join(" ");
  out.className = "";
  out.textContent =
`LEVEL 13 — NO AI ALLOWED

Expires in: ${j.expires_in}s
Nonce: ${j.nonce}

GRID:
${grid}

COORDS:
${coords}

Task:
1) follow coords on grid
2) answer = concatenated chars
3) proof = sha256(answer + ':' + nick + ':' + nonce).slice(0,8)
4) submit: answer-proof`;
}

async function noAiSubmit() {
  const nick = currentNick && currentNick();
  const result = document.getElementById("noaiResult").value.trim();
  const out = document.getElementById("noaiOut");
  const fd = new FormData();
  fd.append("action", "submit");
  fd.append("nick", nick);
  fd.append("result", result);
  const r = await fetch("api/level13.php", { method: "POST", body: fd, credentials: "same-origin" });
  const j = await r.json();
  out.textContent = JSON.stringify(j, null, 2);
  out.className = j.ok ? "ok" : "bad";
}
