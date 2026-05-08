<?php
require_once __DIR__ . '/common.php';
$flags = require __DIR__ . '/flags.php';

$nick = clean_nick($_POST["nick"] ?? "");
if ($nick === false) {
  json_out(array("ok" => false, "message" => "Nick non valido. Usa 2-24 caratteri: lettere, numeri, _ -"), 400);
}

$flag = trim($_POST["flag"] ?? "");
if (!isset($flags[$flag])) {
  json_out(array("ok" => false, "message" => "❌ Flag sbagliata. Bevi un sorso e riprova."), 200);
}

$meta = $flags[$flag];
$data = load_scores();
if (!isset($data["players"][$nick])) {
  $data["players"][$nick] = array("nick" => $nick, "score" => 0, "solved" => array(), "last_solve" => null);
}

$pid = $meta["id"];
if (isset($data["players"][$nick]["solved"][$pid])) {
  json_out(array(
    "ok" => true,
    "duplicate" => true,
    "message" => "✔ Flag già valida, ma già inserita. Niente double spending, Satoshi.",
    "score" => $data["players"][$nick]["score"]
  ));
}

$data["players"][$nick]["solved"][$pid] = array(
  "title" => $meta["title"],
  "points" => $meta["points"],
  "at" => date("Y-m-d H:i:s")
);
$data["players"][$nick]["score"] += $meta["points"];
$data["players"][$nick]["last_solve"] = date("Y-m-d H:i:s");
save_scores($data);

$msg = "✔ FLAG CORRETTA: " . $meta["title"] . " +" . $meta["points"] . " punti";
if (count($data["players"][$nick]["solved"]) >= 15) {
  $msg .= "\n🔥 ALL SYSTEMS COMPROMISED. Hai finito la CTF, incluso il livello 13 NO AI ALLOWED.";
}

json_out(array(
  "ok" => true,
  "message" => $msg,
  "score" => $data["players"][$nick]["score"],
  "solved_count" => count($data["players"][$nick]["solved"])
));
?>
