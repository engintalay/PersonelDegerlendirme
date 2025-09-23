<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

$method = $_SERVER['REQUEST_METHOD'];

// Makine adı ve kullanıcı kodu al
$hostname = gethostname() ?: $_SERVER['SERVER_ADDR'];
$userCode = 'admin'; // Varsayılan kullanıcı kodu, gerektiğinde değiştirilebilir
$data_file = $hostname . '-' . $userCode . '-evaluations_data.json';

// Veri dosyasını okuma fonksiyonu
function readEvaluations($file) {
    if (file_exists($file)) {
        $content = file_get_contents($file);
        return json_decode($content, true) ?: [];
    }
    return [];
}

// Veri dosyasına yazma fonksiyonu
function writeEvaluations($file, $data) {
    $json_data = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    return file_put_contents($file, $json_data) !== false;
}

// Backup oluşturma fonksiyonu
function createBackup($file, $hostname, $userCode) {
    if (file_exists($file)) {
        $backup_file = 'backups/' . $hostname . '-' . $userCode . '-evaluations_backup_' . date('Y-m-d_H-i-s') . '.json';
        
        // Backup klasörü oluştur
        if (!is_dir('backups')) {
            mkdir('backups', 0755, true);
        }
        
        copy($file, $backup_file);
        
        // Eski backupları temizle (30 günden eski)
        $backup_files = glob('backups/' . $hostname . '-' . $userCode . '-evaluations_backup_*.json');
        foreach ($backup_files as $backup) {
            if (filemtime($backup) < time() - (30 * 24 * 60 * 60)) {
                unlink($backup);
            }
        }
    }
}

switch ($method) {
    case 'GET':
        // Değerlendirmeleri getir
        $evaluations = readEvaluations($data_file);
        echo json_encode([
            'success' => true,
            'data' => $evaluations,
            'message' => 'Değerlendirmeler başarıyla getirildi.',
            'count' => count($evaluations)
        ]);
        break;
        
    case 'POST':
        // Yeni değerlendirme ekle
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input || !isset($input['employeeName'])) {
            echo json_encode([
                'success' => false,
                'message' => 'Geçersiz veri formatı.'
            ]);
            exit;
        }
        
        $evaluations = readEvaluations($data_file);
        
        // Yeni değerlendirme verisi
        $new_evaluation = [
            'id' => time() . rand(1000, 9999), // Unique ID
            'employeeName' => trim($input['employeeName']),
            'employeePosition' => trim($input['employeePosition'] ?? 'Belirtilmemiş'),
            'evaluationDate' => $input['evaluationDate'],
            'ratings' => [
                'workQuality' => intval($input['ratings']['workQuality']),
                'teamwork' => intval($input['ratings']['teamwork']),
                'communication' => intval($input['ratings']['communication']),
                'responsibility' => intval($input['ratings']['responsibility']),
                'creativity' => intval($input['ratings']['creativity'])
            ],
            'comments' => trim($input['comments'] ?? ''),
            'averageScore' => $input['averageScore'],
            'createdAt' => date('Y-m-d H:i:s'),
            'updatedAt' => date('Y-m-d H:i:s')
        ];
        
        // Backup oluştur
        createBackup($data_file, $hostname, $userCode);
        
        $evaluations[] = $new_evaluation;
        
        if (writeEvaluations($data_file, $evaluations)) {
            echo json_encode([
                'success' => true,
                'data' => $new_evaluation,
                'message' => 'Değerlendirme başarıyla kaydedildi.',
                'total_count' => count($evaluations)
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Değerlendirme kaydedilirken hata oluştu.'
            ]);
        }
        break;
        
    case 'PUT':
        // Değerlendirme güncelle
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input || !isset($input['id'])) {
            echo json_encode([
                'success' => false,
                'message' => 'Geçersiz veri formatı veya ID eksik.'
            ]);
            exit;
        }
        
        $evaluations = readEvaluations($data_file);
        $found = false;
        
        for ($i = 0; $i < count($evaluations); $i++) {
            if ($evaluations[$i]['id'] == $input['id']) {
                // Backup oluştur
                createBackup($data_file, $hostname, $userCode);
                
                $evaluations[$i] = array_merge($evaluations[$i], [
                    'employeeName' => trim($input['employeeName']),
                    'employeePosition' => trim($input['employeePosition'] ?? 'Belirtilmemiş'),
                    'evaluationDate' => $input['evaluationDate'],
                    'ratings' => $input['ratings'],
                    'comments' => trim($input['comments'] ?? ''),
                    'averageScore' => $input['averageScore'],
                    'updatedAt' => date('Y-m-d H:i:s')
                ]);
                $found = true;
                break;
            }
        }
        
        if ($found && writeEvaluations($data_file, $evaluations)) {
            echo json_encode([
                'success' => true,
                'message' => 'Değerlendirme başarıyla güncellendi.'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => $found ? 'Güncelleme sırasında hata oluştu.' : 'Değerlendirme bulunamadı.'
            ]);
        }
        break;
        
    case 'DELETE':
        // Değerlendirme sil
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input || !isset($input['id'])) {
            echo json_encode([
                'success' => false,
                'message' => 'Silinecek değerlendirme ID\'si belirtilmedi.'
            ]);
            exit;
        }
        
        $evaluations = readEvaluations($data_file);
        $original_count = count($evaluations);
        
        // Backup oluştur
        createBackup($data_file, $hostname, $userCode);
        
        $evaluations = array_filter($evaluations, function($eval) use ($input) {
            return $eval['id'] != $input['id'];
        });
        
        // Array indekslerini yeniden düzenle
        $evaluations = array_values($evaluations);
        
        if (count($evaluations) < $original_count && writeEvaluations($data_file, $evaluations)) {
            echo json_encode([
                'success' => true,
                'message' => 'Değerlendirme başarıyla silindi.',
                'remaining_count' => count($evaluations)
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Değerlendirme silinirken hata oluştu veya değerlendirme bulunamadı.'
            ]);
        }
        break;
        
    default:
        echo json_encode([
            'success' => false,
            'message' => 'Desteklenmeyen HTTP metodu.'
        ]);
        break;
}
?>