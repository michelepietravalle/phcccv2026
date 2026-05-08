<?php
require_once __DIR__ . '/common.php';
json_out(array(
  "oracle" => "tesla-coil-reversal-unit",
  "seed" => "PHCCCV2026",
  "expected_operation" => "reverse seed, prefix with 'reverse:', then sha256",
  "example" => "sha256('reverse:' + reversed_seed)",
  "target_digest" => "562c8a64f664f871529b2052882a6aa9d20b568d6a9430252e07ded69d0f132c",
  "irriverent_hint" => "Se stai brute-forzando sei già ubriaco. Leggi il JSON.",
  "final_flag" => "PHCCCV{tesla_coil_goes_brrrrr_but_you_reversed_it}"
));
?>
