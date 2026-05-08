<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
echo json_encode([
  "level" => 12,
  "name" => "BLACK COIL VM",
  "difficulty" => "follemente difficile",
  "rule" => "No scanning, no bruteforce against server. Everything is offline.",
  "artifacts" => ["assets/blackcoil.vm","assets/blackcoil.js","assets/blackcoil.enc.json"],
  "goal" => "Recover the seed accepted by the VM, derive SHA256('black-coil:' + seed), decrypt the AES-GCM package.",
  "troll_hint" => "La chiave non è nel JavaScript. Il JavaScript è solo il microscopio. Il campione è il bytecode.",
  "serious_hint" => "Invert the VM operations per character. Dependencies only point to previously solved bytes."
], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
?>
