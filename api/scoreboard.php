<?php
require_once __DIR__ . '/common.php';
$data = load_scores();
json_out(array("players" => public_players(array_values($data["players"]))));
?>
