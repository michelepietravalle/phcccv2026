<?php
function json_out($arr, $code = 200) {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  echo json_encode($arr, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
  exit;
}
function data_file() {
  return __DIR__ . '/../data/scoreboard.json';
}
function load_scores() {
  $file = data_file();
  if (!file_exists($file)) {
    return array("players" => array());
  }
  $raw = file_get_contents($file);
  $data = json_decode($raw, true);
  if (!is_array($data) || !isset($data["players"])) {
    return array("players" => array());
  }
  return $data;
}
function save_scores($data) {
  $file = data_file();
  $tmp = $file . ".tmp";
  file_put_contents($tmp, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
  rename($tmp, $file);
}
function clean_nick($nick) {
  $nick = trim($nick ?? "");
  if (!preg_match('/^[a-zA-Z0-9_\-]{2,24}$/', $nick)) {
    return false;
  }
  return $nick;
}
function public_players($players) {
  usort($players, function($a, $b) {
    if (($b["score"] ?? 0) !== ($a["score"] ?? 0)) return ($b["score"] ?? 0) <=> ($a["score"] ?? 0);
    return strcmp($a["last_solve"] ?? "9999", $b["last_solve"] ?? "9999");
  });
  return array_map(function($p) {
    return array(
      "nick" => $p["nick"],
      "score" => $p["score"] ?? 0,
      "solved_count" => count($p["solved"] ?? array()),
      "last_solve" => $p["last_solve"] ?? null
    );
  }, $players);
}
?>
