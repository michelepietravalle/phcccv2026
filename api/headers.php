<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-PHCCCV-Level-6-Flag: PHCCCV{headers_are_spicy}');
echo json_encode(array(
  "ok" => true,
  "body" => "Qui non c'è niente. O forse stai guardando nel posto sbagliato.",
  "hint" => "curl -I https://www.x0r.it/phcccv/api/headers.php"
), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
?>
