<?php
session_start();
require_once __DIR__ . '/common.php';

$config = require __DIR__ . '/level13_config.php';

function hmac_token($secret, $nick, $round, $nonce, $salt) {
  return hash_hmac('sha256', $nick . '|' . $round . '|' . $nonce . '|' . $salt, $secret);
}

function make_grid($seed) {
  $chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  $grid = array();
  $state = hash('sha256', $seed, true);
  $k = 0;
  for ($y=0; $y<6; $y++) {
    $row = array();
    for ($x=0; $x<6; $x++) {
      if ($k >= strlen($state)) { $state = hash('sha256', $state, true); $k = 0; }
      $row[] = $chars[ord($state[$k++]) % strlen($chars)];
    }
    $grid[] = $row;
  }
  return $grid;
}

function path_coords($token) {
  $bytes = hex2bin(substr($token, 0, 24));
  $coords = array();
  for ($i=0; $i<12; $i+=2) {
    $x = ord($bytes[$i]) % 6;
    $y = ord($bytes[$i+1]) % 6;
    $coords[] = array($x, $y);
  }
  return $coords;
}

function path_string($grid, $coords) {
  $s = "";
  foreach ($coords as $c) {
    $s .= $grid[$c[1]][$c[0]];
  }
  return $s;
}

$action = $_GET["action"] ?? $_POST["action"] ?? "start";
$nick = clean_nick($_GET["nick"] ?? $_POST["nick"] ?? "");
if ($nick === false) {
  json_out(array("ok"=>false, "message"=>"Nick non valido."), 400);
}

$now = time();
$round_seconds = intval($config["round_seconds"]);
$round = intdiv($now, $round_seconds);
$salt = "no-ai-allowed-v1";
$secret = $config["event_secret"];

if ($action === "start") {
  $nonce = bin2hex(random_bytes(8));
  $token = hmac_token($secret, $nick, $round, $nonce, $salt);
  $grid = make_grid($token);
  $coords = path_coords($token);

  $_SESSION["l13"] = array(
    "nick" => $nick,
    "round" => $round,
    "nonce" => $nonce,
    "attempts" => 0,
    "created" => $now
  );

  // Return a visual puzzle. The solver must read the grid and follow coords.
  // The coords are returned as pairs, but the answer changes every 45 seconds and is nick-bound.
  json_out(array(
    "ok" => true,
    "name" => "LEVEL 13 — NO AI ALLOWED: Meatspace Oracle",
    "expires_in" => ($round_seconds - ($now % $round_seconds)),
    "instructions" => array(
      "Questa challenge cambia ogni round ed è legata al tuo nick.",
      "Leggi la griglia 6x6.",
      "Segui le coordinate in ordine: x,y con origine in alto a sinistra.",
      "Concatena i caratteri ottenuti.",
      "Poi calcola: SHA256(answer + ':' + nick + ':' + nonce), prendi i primi 8 hex.",
      "Invia result = answer + '-' + first8hex."
    ),
    "nick" => $nick,
    "nonce" => $nonce,
    "grid" => $grid,
    "coords" => $coords,
    "anti_ai_note" => "Il punto non è che una AI non possa ragionare: è che senza round live, nick e nonce la risposta scade e non è riutilizzabile."
  ));
}

if ($action === "submit") {
  $sess = $_SESSION["l13"] ?? null;
  if (!$sess || ($sess["nick"] ?? "") !== $nick) {
    json_out(array("ok"=>false, "message"=>"Sessione mancante o nick diverso. Fai start."), 400);
  }

  if (($now - intval($sess["created"])) > $round_seconds) {
    unset($_SESSION["l13"]);
    json_out(array("ok"=>false, "message"=>"Round scaduto. Fai start di nuovo."), 200);
  }

  $sess["attempts"] = intval($sess["attempts"]) + 1;
  $_SESSION["l13"] = $sess;
  if ($sess["attempts"] > intval($config["max_attempts_per_round"])) {
    json_out(array("ok"=>false, "message"=>"Troppi tentativi per questo round. Aspetta il prossimo."), 429);
  }

  $nonce = $sess["nonce"];
  $round = intval($sess["round"]);
  $token = hmac_token($secret, $nick, $round, $nonce, $salt);
  $grid = make_grid($token);
  $coords = path_coords($token);
  $answer = path_string($grid, $coords);
  $proof = substr(hash('sha256', $answer . ':' . $nick . ':' . $nonce), 0, 8);
  $expected = $answer . '-' . $proof;

  $result = trim($_POST["result"] ?? "");
  if (!hash_equals($expected, $result)) {
    json_out(array(
      "ok"=>false,
      "message"=>"NOPE. Risposta sbagliata, scaduta o copiata da un LLM troppo sicuro di sé.",
      "attempts"=>$sess["attempts"]
    ), 200);
  }

  json_out(array(
    "ok"=>true,
    "message"=>"ACCESS GRANTED. NO AI ALLOWED, MEATSPACE WINS.",
    "flag"=>$config["flag"],
    "submit_this_flag_to_scoreboard"=>$config["flag"]
  ));
}

json_out(array("ok"=>false, "message"=>"Azione sconosciuta."), 400);
?>
