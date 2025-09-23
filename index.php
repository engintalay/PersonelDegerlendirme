<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Personel Değerlendirme Sistemi</title>
    <link rel="stylesheet" href="styles.css">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.23/jspdf.plugin.autotable.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
</head>
<body>
    <!-- Header -->
    <header class="header">
        <div class="container">
            <h1><i class="fas fa-users"></i> Personel Değerlendirme Sistemi</h1>
            <nav class="nav">
                <button class="nav-btn active" onclick="showSection('dashboard')">
                    <i class="fas fa-chart-dashboard"></i> Ana Panel
                </button>
                <button class="nav-btn" onclick="showSection('evaluation')">
                    <i class="fas fa-clipboard-list"></i> Değerlendirme
                </button>
                <button class="nav-btn" onclick="showSection('reports')">
                    <i class="fas fa-chart-bar"></i> Raporlar
                </button>
                <button class="nav-btn" onclick="showSection('employees')">
                    <i class="fas fa-user-friends"></i> Personeller
                </button>
            </nav>
        </div>
    </header>

    <!-- Main Container -->
    <main class="main">
        <div class="container">
            
            <!-- Dashboard Section -->
            <section id="dashboard" class="section active">
                <h2 class="section-title">Ana Panel</h2>
                <div class="stats-grid">
                    <div class="stat-card">
                        <i class="fas fa-users stat-icon"></i>
                        <h3>Toplam Personel</h3>
                        <p class="stat-number" id="totalEmployees">0</p>
                    </div>
                    <div class="stat-card">
                        <i class="fas fa-star stat-icon"></i>
                        <h3>Ortalama Puan</h3>
                        <p class="stat-number" id="averageScore">0.0</p>
                    </div>
                    <div class="stat-card">
                        <i class="fas fa-check-circle stat-icon"></i>
                        <h3>Tamamlanan Değerlendirme</h3>
                        <p class="stat-number" id="completedEvaluations">0</p>
                    </div>
                    <div class="stat-card">
                        <i class="fas fa-trophy stat-icon"></i>
                        <h3>En Yüksek Puan</h3>
                        <p class="stat-number" id="highestScore">0</p>
                    </div>
                </div>

                <div class="sync-section">
                    <h3>Veri Yönetimi</h3>
                    <div class="sync-actions">
                        <button class="btn-secondary" onclick="loadEvaluationsFromServer()">
                            <i class="fas fa-sync-alt"></i> Sunucudan Yükle
                        </button>
                        <button class="btn-secondary" onclick="syncWithServer()">
                            <i class="fas fa-cloud-upload-alt"></i> LocalStorage'ı Senkronize Et
                        </button>
                    </div>
                </div>

                <div class="recent-evaluations">
                    <h3>Son Değerlendirmeler</h3>
                    <div id="recentList" class="evaluation-list">
                        <p class="no-data">Henüz değerlendirme bulunmamaktadır.</p>
                    </div>
                </div>
            </section>

            <!-- Evaluation Section -->
            <section id="evaluation" class="section">
                <h2 class="section-title">Personel Değerlendirme</h2>
                
                <div class="evaluation-form">
                    <form id="evaluationForm">
                        <div class="form-group">
                            <label for="employeeName">Personel Adı Soyadı *</label>
                            <input type="text" id="employeeName" name="employeeName" required>
                        </div>

                        <div class="form-group">
                            <label for="employeePosition">Pozisyon</label>
                            <input type="text" id="employeePosition" name="employeePosition" placeholder="Örn: Yazılım Geliştirici">
                        </div>

                        <div class="form-group">
                            <label for="evaluationDate">Değerlendirme Tarihi *</label>
                            <input type="date" id="evaluationDate" name="evaluationDate" required>
                        </div>

                        <div class="criteria-section">
                            <h3>Değerlendirme Kriterleri (1-10 Puan)</h3>
                            
                            <div class="criteria-item">
                                <label>İş Kalitesi</label>
                                <div class="rating-container">
                                    <div class="rating" data-rating="workQuality">
                                        <span class="star" data-value="1">★</span>
                                        <span class="star" data-value="2">★</span>
                                        <span class="star" data-value="3">★</span>
                                        <span class="star" data-value="4">★</span>
                                        <span class="star" data-value="5">★</span>
                                        <span class="star" data-value="6">★</span>
                                        <span class="star" data-value="7">★</span>
                                        <span class="star" data-value="8">★</span>
                                        <span class="star" data-value="9">★</span>
                                        <span class="star" data-value="10">★</span>
                                    </div>
                                    <span class="rating-value" id="workQualityValue">0</span>
                                </div>
                            </div>

                            <div class="criteria-item">
                                <label>Takım Çalışması</label>
                                <div class="rating-container">
                                    <div class="rating" data-rating="teamwork">
                                        <span class="star" data-value="1">★</span>
                                        <span class="star" data-value="2">★</span>
                                        <span class="star" data-value="3">★</span>
                                        <span class="star" data-value="4">★</span>
                                        <span class="star" data-value="5">★</span>
                                        <span class="star" data-value="6">★</span>
                                        <span class="star" data-value="7">★</span>
                                        <span class="star" data-value="8">★</span>
                                        <span class="star" data-value="9">★</span>
                                        <span class="star" data-value="10">★</span>
                                    </div>
                                    <span class="rating-value" id="teamworkValue">0</span>
                                </div>
                            </div>

                            <div class="criteria-item">
                                <label>İletişim</label>
                                <div class="rating-container">
                                    <div class="rating" data-rating="communication">
                                        <span class="star" data-value="1">★</span>
                                        <span class="star" data-value="2">★</span>
                                        <span class="star" data-value="3">★</span>
                                        <span class="star" data-value="4">★</span>
                                        <span class="star" data-value="5">★</span>
                                        <span class="star" data-value="6">★</span>
                                        <span class="star" data-value="7">★</span>
                                        <span class="star" data-value="8">★</span>
                                        <span class="star" data-value="9">★</span>
                                        <span class="star" data-value="10">★</span>
                                    </div>
                                    <span class="rating-value" id="communicationValue">0</span>
                                </div>
                            </div>

                            <div class="criteria-item">
                                <label>Sorumluluk</label>
                                <div class="rating-container">
                                    <div class="rating" data-rating="responsibility">
                                        <span class="star" data-value="1">★</span>
                                        <span class="star" data-value="2">★</span>
                                        <span class="star" data-value="3">★</span>
                                        <span class="star" data-value="4">★</span>
                                        <span class="star" data-value="5">★</span>
                                        <span class="star" data-value="6">★</span>
                                        <span class="star" data-value="7">★</span>
                                        <span class="star" data-value="8">★</span>
                                        <span class="star" data-value="9">★</span>
                                        <span class="star" data-value="10">★</span>
                                    </div>
                                    <span class="rating-value" id="responsibilityValue">0</span>
                                </div>
                            </div>

                            <div class="criteria-item">
                                <label>Yaratıcılık</label>
                                <div class="rating-container">
                                    <div class="rating" data-rating="creativity">
                                        <span class="star" data-value="1">★</span>
                                        <span class="star" data-value="2">★</span>
                                        <span class="star" data-value="3">★</span>
                                        <span class="star" data-value="4">★</span>
                                        <span class="star" data-value="5">★</span>
                                        <span class="star" data-value="6">★</span>
                                        <span class="star" data-value="7">★</span>
                                        <span class="star" data-value="8">★</span>
                                        <span class="star" data-value="9">★</span>
                                        <span class="star" data-value="10">★</span>
                                    </div>
                                    <span class="rating-value" id="creativityValue">0</span>
                                </div>
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="comments">Yorumlar</label>
                            <textarea id="comments" name="comments" rows="4" placeholder="Değerlendirme hakkında detaylı yorumunuzu yazabilirsiniz..."></textarea>
                        </div>

                        <div class="total-score">
                            <h3>Toplam Puan: <span id="totalScore">0</span>/10</h3>
                        </div>

                        <button type="submit" class="btn-primary">
                            <i class="fas fa-save"></i> Değerlendirmeyi Kaydet
                        </button>
                    </form>
                </div>
            </section>

            <!-- Reports Section -->
            <section id="reports" class="section">
                <h2 class="section-title">Değerlendirme Raporları</h2>
                
                <div class="report-actions">
                    <button class="btn-primary" onclick="exportDetailedPersonnelReport()">
                        <i class="fas fa-chart-line"></i> Detaylı Personel Raporu (PDF)
                    </button>
                </div>
                
                <div class="filter-section">
                    <div class="filter-group">
                        <label for="filterEmployee">Personel:</label>
                        <select id="filterEmployee">
                            <option value="">Tümü</option>
                        </select>
                    </div>
                    <div class="filter-group">
                        <label for="filterDateFrom">Tarih (Başlangıç):</label>
                        <input type="date" id="filterDateFrom">
                    </div>
                    <div class="filter-group">
                        <label for="filterDateTo">Tarih (Bitiş):</label>
                        <input type="date" id="filterDateTo">
                    </div>
                    <div class="filter-actions">
                        <button class="btn-secondary" onclick="filterReports()">
                            <i class="fas fa-filter"></i> Filtrele
                        </button>
                        <button class="btn-pdf" onclick="exportToPDF()">
                            <i class="fas fa-file-pdf"></i> PDF İndir (Tablo)
                        </button>
                        <button class="btn-pdf" onclick="exportVisualPDF()" style="background: linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%);">
                            <i class="fas fa-image"></i> Görsel PDF İndir
                        </button>
                        <button class="btn-excel" onclick="exportToExcel()">
                            <i class="fas fa-file-excel"></i> Excel İndir
                        </button>
                    </div>
                </div>

                <div class="reports-table">
                    <table id="reportsTable">
                        <thead>
                            <tr>
                                <th>Personel</th>
                                <th>Pozisyon</th>
                                <th>Tarih</th>
                                <th>İş Kalitesi</th>
                                <th>Takım Çalışması</th>
                                <th>İletişim</th>
                                <th>Sorumluluk</th>
                                <th>Yaratıcılık</th>
                                <th>Ortalama</th>
                                <th>İşlem</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr class="no-data">
                                <td colspan="10">Henüz değerlendirme bulunmamaktadır.</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <!-- Employees Section -->
            <section id="employees" class="section">
                <h2 class="section-title">Personel Listesi</h2>
                
                <div class="employees-grid" id="employeesGrid">
                    <p class="no-data">Henüz personel değerlendirmesi bulunmamaktadır.</p>
                </div>
            </section>
        </div>
    </main>

    <!-- Success Modal -->
    <div id="successModal" class="modal">
        <div class="modal-content">
            <span class="close">&times;</span>
            <div class="modal-body">
                <i class="fas fa-check-circle success-icon"></i>
                <h3>Başarılı!</h3>
                <p id="successMessage">Değerlendirme başarıyla kaydedildi.</p>
            </div>
        </div>
    </div>

    <!-- Footer -->
    <footer class="footer">
        <div class="container">
            <p>&copy; 2024 Personel Değerlendirme Sistemi. Tüm hakları saklıdır.</p>
            <p><a href="https://github.com/engintalay/PersonelDegerlendirme" target="_blank" style="color: #667eea; text-decoration: none;"><i class="fab fa-github"></i> GitHub</a></p>
        </div>
    </footer>

    <script src="script.js"></script>
</body>
</html>
