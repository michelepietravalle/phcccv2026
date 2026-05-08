<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
echo json_encode([
  "level" => 11,
  "name" => "THE COIL REMEMBERS",
  "difficulty" => "painfully spicy",
  "hint_1" => "Il CSS contiene una stringa binaria.",
  "hint_2" => "Il JS contiene un frammento base64.",
  "hint_3" => "La chiave nasce da sha256(concat).",
  "hint_4" => "assets/coil.dat contiene un payload dopo la riga PAYLOAD=",
  "hint_5" => "XOR repeating key, primi 16 byte del digest.",
  "disclaimer" => "Niente exploit reali: solo reverse, encoding e dolore."
], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
?>
