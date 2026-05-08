<?php
require_once __DIR__ . '/common.php';
$u = $_POST['username'] ?? $_GET['username'] ?? '';
if ($u === "admin'--" || $u === "admin' OR '1'='1'--") {
  json_out(array("ok" => true, "message" => "Welcome admin", "flag" => "PHCCCV{classic_injection_party_trick}"));
} else {
  json_out(array("ok" => false, "message" => "ACCESS DENIED", "hint" => "admin'--"));
}
?>
