<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

require_once 'config.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';
$input = json_decode(file_get_contents("php://input"), true);

function callGoogleScript($action, $data = null, $method = 'GET') {
    $url = GOOGLE_SCRIPT_URL . '?action=' . $action;
    $options = [
        'http' => [
            'method' => $method,
            'header' => "Content-Type: application/json\r\n",
            'ignore_errors' => true
        ]
    ];
    if ($method === 'POST' && $data) {
        $options['http']['content'] = json_encode($data);
    }
    $context = stream_context_create($options);
    $result = @file_get_contents($url, false, $context);
    
    if ($result === false) return ["status" => "error", "message" => "ไม่สามารถเชื่อมต่อกับ Google Script ได้"];
    return json_decode($result, true);
}

switch ($action) {
    case 'login':
        $email = $input['email'] ?? '';
        if (empty($email)) {
            echo json_encode(["status" => "error", "message" => "กรุณากรอกอีเมล"]);
            exit;
        }

        $users = callGoogleScript('get_users');
        if (!isset($users['data'])) {
            echo json_encode(["status" => "error", "message" => "ไม่สามารถดึงข้อมูลผู้ใช้ได้"]);
            exit;
        }

        $foundUser = null;
        foreach ($users['data'] as $u) {
            if (strtolower($u['email']) === strtolower($email)) { $foundUser = $u; break; }
        }

        if (!$foundUser) {
            echo json_encode(["status" => "error", "message" => "ไม่พบอีเมลนี้ในระบบ"]);
            exit;
        }

        $token = base64_encode($foundUser['email'] . '|' . time());
        echo json_encode(["status" => "success", "token" => $token, "user" => $foundUser]);
        break;

    case 'create_order':
        $res = callGoogleScript('createOrder', $input, 'POST');
        echo json_encode($res);
        break;

    default:
        echo json_encode(["status" => "error", "message" => "คำสั่งไม่ถูกต้อง"]);
        break;
}
?>