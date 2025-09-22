// Global değişkenler
let evaluations = [];
let currentRatings = {
    workQuality: 0,
    teamwork: 0,
    communication: 0,
    responsibility: 0,
    creativity: 0
};

// API yapılandırması
const API_BASE_URL = 'api.php';

// Sayfa yüklendiğinde çalışacak fonksiyon
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Uygulamayı başlatma
function initializeApp() {
    setupEventListeners();
    setupRatingSystem();
    setCurrentDate();
    loadEvaluationsFromServer();
}

// Event listener'ları kurma
function setupEventListeners() {
    // Form submit
    document.getElementById('evaluationForm').addEventListener('submit', handleFormSubmit);
    
    // Modal kapatma
    document.querySelector('.close').addEventListener('click', closeModal);
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('successModal');
        if (event.target === modal) {
            closeModal();
        }
    });
    
    // Filtre butonları
    document.getElementById('filterDateFrom').addEventListener('change', filterReports);
    document.getElementById('filterDateTo').addEventListener('change', filterReports);
    document.getElementById('filterEmployee').addEventListener('change', filterReports);
}

// Yıldız puanlama sistemini kurma
function setupRatingSystem() {
    const ratings = document.querySelectorAll('.rating');
    
    ratings.forEach(rating => {
        const stars = rating.querySelectorAll('.star');
        const ratingType = rating.dataset.rating;
        
        stars.forEach((star, index) => {
            star.addEventListener('mouseenter', function() {
                highlightStars(stars, index + 1);
            });
            
            star.addEventListener('mouseleave', function() {
                highlightStars(stars, currentRatings[ratingType]);
            });
            
            star.addEventListener('click', function() {
                const value = parseInt(star.dataset.value);
                currentRatings[ratingType] = value;
                updateRatingDisplay(ratingType, value);
                updateTotalScore();
            });
        });
    });
}

// Yıldızları vurgulama
function highlightStars(stars, count) {
    stars.forEach((star, index) => {
        if (index < count) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

// Puanlama görünümünü güncelleme
function updateRatingDisplay(ratingType, value) {
    const valueElement = document.getElementById(ratingType + 'Value');
    valueElement.textContent = value;
    
    const stars = document.querySelector(`[data-rating="${ratingType}"]`).querySelectorAll('.star');
    highlightStars(stars, value);
}

// Toplam puanı güncelleme
function updateTotalScore() {
    const total = Object.values(currentRatings).reduce((sum, rating) => sum + rating, 0);
    const average = (total / Object.keys(currentRatings).length).toFixed(1);
    document.getElementById('totalScore').textContent = average;
}

// Mevcut tarihi ayarlama
function setCurrentDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('evaluationDate').value = today;
}

// Sekme geçişi
function showSection(sectionName) {
    // Tüm sekmeleri gizle
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Tüm navigasyon butonlarından active sınıfını kaldır
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Seçilen sekmeyi göster
    document.getElementById(sectionName).classList.add('active');
    
    // İlgili navigasyon butonunu aktif yap
    event.target.classList.add('active');
    
    // Sekmeler arası geçişte verileri güncelle
    if (sectionName === 'dashboard') {
        updateDashboard();
    } else if (sectionName === 'reports') {
        loadReports();
    } else if (sectionName === 'employees') {
        loadEmployees();
    }
}

// Form gönderimi işleme
function handleFormSubmit(event) {
    event.preventDefault();
    
    // Form verilerini al
    const formData = new FormData(event.target);
    const employeeName = formData.get('employeeName').trim();
    const employeePosition = formData.get('employeePosition').trim();
    const evaluationDate = formData.get('evaluationDate');
    const comments = formData.get('comments').trim();
    
    // Validasyon
    if (!employeeName || !evaluationDate) {
        alert('Lütfen zorunlu alanları doldurunuz!');
        return;
    }
    
    // Tüm puanların verildiğini kontrol et
    const hasAllRatings = Object.values(currentRatings).every(rating => rating > 0);
    if (!hasAllRatings) {
        alert('Lütfen tüm kriterleri puanlayınız!');
        return;
    }
    
    // Değerlendirme nesnesi oluştur
    const evaluation = {
        id: Date.now(),
        employeeName: employeeName,
        employeePosition: employeePosition || 'Belirtilmemiş',
        evaluationDate: evaluationDate,
        ratings: { ...currentRatings },
        comments: comments,
        averageScore: (Object.values(currentRatings).reduce((sum, rating) => sum + rating, 0) / Object.keys(currentRatings).length).toFixed(1),
        createdAt: new Date().toISOString()
    };
    
    // Değerlendirmeyi sunucuya kaydet
    saveEvaluationToServer(evaluation);
}

// Formu sıfırlama
function resetForm() {
    document.getElementById('evaluationForm').reset();
    
    // Puanları sıfırla
    currentRatings = {
        workQuality: 0,
        teamwork: 0,
        communication: 0,
        responsibility: 0,
        creativity: 0
    };
    
    // Yıldızları sıfırla
    document.querySelectorAll('.star').forEach(star => {
        star.classList.remove('active');
    });
    
    // Puanlama değerlerini sıfırla
    document.querySelectorAll('.rating-value').forEach(value => {
        value.textContent = '0';
    });
    
    // Toplam puanı sıfırla
    document.getElementById('totalScore').textContent = '0';
    
    // Tarihi yeniden ayarla
    setCurrentDate();
}

// Başarı modalını gösterme
function showSuccessModal(message) {
    document.getElementById('successMessage').textContent = message;
    document.getElementById('successModal').style.display = 'block';
    
    // 3 saniye sonra otomatik kapat
    setTimeout(() => {
        closeModal();
    }, 3000);
}

// Modal kapatma
function closeModal() {
    document.getElementById('successModal').style.display = 'none';
}

// Dashboard güncelleme
function updateDashboard() {
    const totalEmployees = new Set(evaluations.map(e => e.employeeName)).size;
    const totalEvaluations = evaluations.length;
    const averageScore = evaluations.length > 0 
        ? (evaluations.reduce((sum, e) => sum + parseFloat(e.averageScore), 0) / evaluations.length).toFixed(1)
        : '0.0';
    const highestScore = evaluations.length > 0 
        ? Math.max(...evaluations.map(e => parseFloat(e.averageScore))).toFixed(1)
        : '0';
    
    // İstatistikleri güncelle
    document.getElementById('totalEmployees').textContent = totalEmployees;
    document.getElementById('averageScore').textContent = averageScore;
    document.getElementById('completedEvaluations').textContent = totalEvaluations;
    document.getElementById('highestScore').textContent = highestScore;
    
    // Son değerlendirmeleri göster
    showRecentEvaluations();
}

// Son değerlendirmeleri gösterme
function showRecentEvaluations() {
    const recentList = document.getElementById('recentList');
    const recentEvaluations = evaluations
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    
    if (recentEvaluations.length === 0) {
        recentList.innerHTML = '<p class="no-data">Henüz değerlendirme bulunmamaktadır.</p>';
        return;
    }
    
    recentList.innerHTML = recentEvaluations.map(evaluation => `
        <div class="evaluation-item">
            <div class="evaluation-info">
                <strong>${evaluation.employeeName}</strong>
                <span class="evaluation-position">${evaluation.employeePosition}</span>
                <small>${formatDate(evaluation.evaluationDate)}</small>
            </div>
            <div class="evaluation-score">${evaluation.averageScore}/10</div>
        </div>
    `).join('');
}

// Raporları yükleme
function loadReports() {
    updateEmployeeFilter();
    displayReports(evaluations);
}

// Personel filtresini güncelleme
function updateEmployeeFilter() {
    const filterSelect = document.getElementById('filterEmployee');
    const employees = [...new Set(evaluations.map(e => e.employeeName))];
    
    filterSelect.innerHTML = '<option value="">Tümü</option>';
    employees.forEach(employee => {
        filterSelect.innerHTML += `<option value="${employee}">${employee}</option>`;
    });
}

// Raporları filtreleme
function filterReports() {
    const employeeFilter = document.getElementById('filterEmployee').value;
    const dateFromFilter = document.getElementById('filterDateFrom').value;
    const dateToFilter = document.getElementById('filterDateTo').value;
    
    let filteredEvaluations = evaluations;
    
    if (employeeFilter) {
        filteredEvaluations = filteredEvaluations.filter(e => e.employeeName === employeeFilter);
    }
    
    if (dateFromFilter) {
        filteredEvaluations = filteredEvaluations.filter(e => e.evaluationDate >= dateFromFilter);
    }
    
    if (dateToFilter) {
        filteredEvaluations = filteredEvaluations.filter(e => e.evaluationDate <= dateToFilter);
    }
    
    displayReports(filteredEvaluations);
}

// Raporları görüntüleme
function displayReports(reportData) {
    const tableBody = document.querySelector('#reportsTable tbody');
    
    if (reportData.length === 0) {
        tableBody.innerHTML = '<tr class="no-data"><td colspan="10">Henüz değerlendirme bulunmamaktadır.</td></tr>';
        return;
    }
    
    tableBody.innerHTML = reportData
        .sort((a, b) => new Date(b.evaluationDate) - new Date(a.evaluationDate))
        .map(evaluation => `
            <tr>
                <td><strong>${evaluation.employeeName}</strong></td>
                <td>${evaluation.employeePosition}</td>
                <td>${formatDate(evaluation.evaluationDate)}</td>
                <td>${evaluation.ratings.workQuality}/10</td>
                <td>${evaluation.ratings.teamwork}/10</td>
                <td>${evaluation.ratings.communication}/10</td>
                <td>${evaluation.ratings.responsibility}/10</td>
                <td>${evaluation.ratings.creativity}/10</td>
                <td><strong>${evaluation.averageScore}/10</strong></td>
                <td>
                    <button class="btn-secondary" onclick="viewEvaluationDetails(${evaluation.id})" title="Detayları Gör">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-secondary" onclick="deleteEvaluation(${evaluation.id})" title="Sil" style="margin-left: 5px; background: #e53e3e;">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
}

// Personelleri yükleme
function loadEmployees() {
    const employeesGrid = document.getElementById('employeesGrid');
    
    // Personel başına ortalama hesapla
    const employeeStats = {};
    evaluations.forEach(evaluation => {
        if (!employeeStats[evaluation.employeeName]) {
            employeeStats[evaluation.employeeName] = {
                name: evaluation.employeeName,
                position: evaluation.employeePosition,
                scores: [],
                evaluationCount: 0
            };
        }
        employeeStats[evaluation.employeeName].scores.push(parseFloat(evaluation.averageScore));
        employeeStats[evaluation.employeeName].evaluationCount++;
    });
    
    const employees = Object.values(employeeStats);
    
    if (employees.length === 0) {
        employeesGrid.innerHTML = '<p class="no-data">Henüz personel değerlendirmesi bulunmamaktadır.</p>';
        return;
    }
    
    // Ortalama puana göre sırala
    employees.sort((a, b) => {
        const avgA = a.scores.reduce((sum, score) => sum + score, 0) / a.scores.length;
        const avgB = b.scores.reduce((sum, score) => sum + score, 0) / b.scores.length;
        return avgB - avgA;
    });
    
    employeesGrid.innerHTML = employees.map(employee => {
        const avgScore = (employee.scores.reduce((sum, score) => sum + score, 0) / employee.scores.length).toFixed(1);
        return `
            <div class="employee-card">
                <div class="employee-name">${employee.name}</div>
                <div class="employee-position">${employee.position}</div>
                <div class="employee-score">
                    <div>Ortalama: ${avgScore}/10</div>
                    <small>${employee.evaluationCount} değerlendirme</small>
                </div>
            </div>
        `;
    }).join('');
}

// Değerlendirme detaylarını görüntüleme
function viewEvaluationDetails(evaluationId) {
    const evaluation = evaluations.find(e => e.id === evaluationId);
    if (!evaluation) return;
    
    const detailsHTML = `
        <div style="text-align: left;">
            <h3>Değerlendirme Detayları</h3>
            <p><strong>Personel:</strong> ${evaluation.employeeName}</p>
            <p><strong>Pozisyon:</strong> ${evaluation.employeePosition}</p>
            <p><strong>Tarih:</strong> ${formatDate(evaluation.evaluationDate)}</p>
            <hr>
            <p><strong>İş Kalitesi:</strong> ${evaluation.ratings.workQuality}/10</p>
            <p><strong>Takım Çalışması:</strong> ${evaluation.ratings.teamwork}/10</p>
            <p><strong>İletişim:</strong> ${evaluation.ratings.communication}/10</p>
            <p><strong>Sorumluluk:</strong> ${evaluation.ratings.responsibility}/10</p>
            <p><strong>Yaratıcılık:</strong> ${evaluation.ratings.creativity}/10</p>
            <hr>
            <p><strong>Ortalama Puan:</strong> ${evaluation.averageScore}/10</p>
            ${evaluation.comments ? `<p><strong>Yorumlar:</strong> ${evaluation.comments}</p>` : ''}
        </div>
    `;
    
    document.getElementById('successMessage').innerHTML = detailsHTML;
    document.getElementById('successModal').style.display = 'block';
}

// Değerlendirme silme
function deleteEvaluation(evaluationId) {
    if (confirm('Bu değerlendirmeyi silmek istediğinizden emin misiniz?')) {
        deleteEvaluationFromServer(evaluationId);
    }
}

// Tarih formatlama
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Verileri dışa aktarma
function exportData() {
    if (evaluations.length === 0) {
        alert('Dışa aktaracak değerlendirme bulunmamaktadır!');
        return;
    }
    
    const dataStr = JSON.stringify(evaluations, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `personel_degerlendirme_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
}

// Verileri içe aktarma
function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            if (Array.isArray(importedData)) {
                evaluations = importedData;
                localStorage.setItem('evaluations', JSON.stringify(evaluations));
                updateDashboard();
                loadReports();
                loadEmployees();
                showSuccessModal('Veriler başarıyla içe aktarıldı!');
            } else {
                throw new Error('Geçersiz dosya formatı');
            }
        } catch (error) {
            alert('Dosya okuma hatası: ' + error.message);
        }
    };
    reader.readAsText(file);
}

// Klavye kısayolları
document.addEventListener('keydown', function(event) {
    // ESC tuşu ile modal kapatma
    if (event.key === 'Escape') {
        closeModal();
    }
    
    // Ctrl+S ile form kaydetme
    if (event.ctrlKey && event.key === 's') {
        event.preventDefault();
        const form = document.getElementById('evaluationForm');
        if (form && document.getElementById('evaluation').classList.contains('active')) {
            form.dispatchEvent(new Event('submit'));
        }
    }
});

// Sayfa yenilenme uyarısı (eğer form doldurulmuşsa)
window.addEventListener('beforeunload', function(event) {
    const hasUnsavedData = Object.values(currentRatings).some(rating => rating > 0) ||
                          document.getElementById('employeeName').value.trim() !== '';
    
    if (hasUnsavedData) {
        event.preventDefault();
        event.returnValue = 'Kaydedilmemiş değişiklikleriniz var. Sayfayı kapatmak istediğinizden emin misiniz?';
    }
});

// Performans optimizasyonu için debounce fonksiyonu
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Türkçe karakter dönüştürme fonksiyonu
function convertTurkishText(text) {
    if (!text) return '';
    
    const turkishChars = {
        'ç': 'c', 'Ç': 'C',
        'ğ': 'g', 'Ğ': 'G', 
        'ı': 'i', 'İ': 'I',
        'ö': 'o', 'Ö': 'O',
        'ş': 's', 'Ş': 'S',
        'ü': 'u', 'Ü': 'U'
    };
    
    return text.replace(/[çÇğĞıİöÖşŞüÜ]/g, function(match) {
        return turkishChars[match] || match;
    });
}

// Filtreleme işlemini optimize etme
const debouncedFilter = debounce(filterReports, 300);

// API Fonksiyonları
async function loadEvaluationsFromServer() {
    try {
        showLoading(true);
        const response = await fetch(API_BASE_URL, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        const result = await response.json();
        
        if (result.success) {
            evaluations = result.data || [];
            updateDashboard();
            loadReports();
            loadEmployees();
            console.log(`${result.count} değerlendirme sunucudan yüklendi.`);
        } else {
            console.error('Veriler yüklenirken hata:', result.message);
            showSuccessModal('Veriler yüklenirken hata oluştu: ' + result.message);
        }
    } catch (error) {
        console.error('Sunucu bağlantı hatası:', error);
        showSuccessModal('Sunucuya bağlanırken hata oluştu. LocalStorage verileri kullanılacak.');
        // Fallback: LocalStorage'dan yükle
        evaluations = JSON.parse(localStorage.getItem('evaluations')) || [];
        updateDashboard();
        loadReports();
        loadEmployees();
    } finally {
        showLoading(false);
    }
}

async function saveEvaluationToServer(evaluation) {
    try {
        showLoading(true);
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(evaluation)
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Başarılı kayıt
            evaluations.push(result.data);
            
            // LocalStorage'a da yedek kaydet
            localStorage.setItem('evaluations', JSON.stringify(evaluations));
            
            // Formu temizle
            resetForm();
            
            // Başarı mesajını göster
            showSuccessModal('Değerlendirme başarıyla kaydedildi! (Toplam: ' + result.total_count + ')');
            
            // Verileri güncelle
            updateDashboard();
            updateEmployeeFilter();
        } else {
            showSuccessModal('Kaydetme hatası: ' + result.message);
        }
    } catch (error) {
        console.error('Kaydetme hatası:', error);
        showSuccessModal('Sunucuya kaydetme başarısız. Veri LocalStorage\'a kaydedildi.');
        
        // Fallback: LocalStorage'a kaydet
        evaluations.push(evaluation);
        localStorage.setItem('evaluations', JSON.stringify(evaluations));
        resetForm();
        showSuccessModal('Değerlendirme LocalStorage\'a kaydedildi!');
        updateDashboard();
        updateEmployeeFilter();
    } finally {
        showLoading(false);
    }
}

async function deleteEvaluationFromServer(evaluationId) {
    try {
        showLoading(true);
        const response = await fetch(API_BASE_URL, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ id: evaluationId })
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Local array'den de sil
            evaluations = evaluations.filter(e => e.id != evaluationId);
            
            // LocalStorage'ı güncelle
            localStorage.setItem('evaluations', JSON.stringify(evaluations));
            
            // Verileri güncelle
            updateDashboard();
            loadReports();
            loadEmployees();
            
            showSuccessModal('Değerlendirme başarıyla silindi! (Kalan: ' + result.remaining_count + ')');
        } else {
            showSuccessModal('Silme hatası: ' + result.message);
        }
    } catch (error) {
        console.error('Silme hatası:', error);
        showSuccessModal('Sunucudan silme başarısız.');
    } finally {
        showLoading(false);
    }
}

// Yükleniyor göstergesi
function showLoading(show) {
    let loadingDiv = document.getElementById('loading-indicator');
    
    if (!loadingDiv) {
        loadingDiv = document.createElement('div');
        loadingDiv.id = 'loading-indicator';
        loadingDiv.innerHTML = `
            <div class="loading-overlay">
                <div class="loading-spinner">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>İşlem gerçekleştiriliyor...</p>
                </div>
            </div>
        `;
        document.body.appendChild(loadingDiv);
    }
    
    loadingDiv.style.display = show ? 'block' : 'none';
}

// Senkronizasyon fonksiyonu
async function syncWithServer() {
    try {
        // LocalStorage verilerini al
        const localData = JSON.parse(localStorage.getItem('evaluations')) || [];
        
        if (localData.length === 0) {
            showSuccessModal('Senkronize edilecek veri bulunamadı.');
            return;
        }
        
        showLoading(true);
        let successCount = 0;
        
        for (const evaluation of localData) {
            try {
                const response = await fetch(API_BASE_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(evaluation)
                });
                
                const result = await response.json();
                if (result.success) {
                    successCount++;
                }
            } catch (error) {
                console.error('Senkronizasyon hatası:', error);
            }
        }
        
        if (successCount > 0) {
            showSuccessModal(`${successCount} değerlendirme sunucuya senkronize edildi.`);
            // Sunucudan güncel verileri yükle
            loadEvaluationsFromServer();
        } else {
            showSuccessModal('Senkronizasyon başarısız.');
        }
    } catch (error) {
        console.error('Senkronizasyon hatası:', error);
        showSuccessModal('Senkronizasyon sırasında hata oluştu.');
    } finally {
        showLoading(false);
    }
}

// PDF Export Fonksiyonu
function exportToPDF() {
    // Mevcut filtrelenmiş verileri al
    const employeeFilter = document.getElementById('filterEmployee').value;
    const dateFromFilter = document.getElementById('filterDateFrom').value;
    const dateToFilter = document.getElementById('filterDateTo').value;
    
    let filteredEvaluations = evaluations;
    
    if (employeeFilter) {
        filteredEvaluations = filteredEvaluations.filter(e => e.employeeName === employeeFilter);
    }
    
    if (dateFromFilter) {
        filteredEvaluations = filteredEvaluations.filter(e => e.evaluationDate >= dateFromFilter);
    }
    
    if (dateToFilter) {
        filteredEvaluations = filteredEvaluations.filter(e => e.evaluationDate <= dateToFilter);
    }
    
    if (filteredEvaluations.length === 0) {
        alert('PDF oluşturulacak veri bulunmamaktadır!');
        return;
    }
    
    // jsPDF instance oluştur
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
    });
    
    // Türkçe font desteği için - Times veya Courier kullan
    doc.setFont('times', 'normal');
    
    // Başlık
    doc.setFontSize(20);
    doc.setTextColor(102, 126, 234);
    doc.text(convertTurkishText('Personel Değerlendirme Raporu'), 148, 25, { align: 'center' });
    
    // Tarih bilgisi
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    const today = new Date().toLocaleDateString('tr-TR');
    doc.text(convertTurkishText(`Rapor Tarihi: ${today}`), 148, 35, { align: 'center' });
    
    // Filtre bilgileri
    let filterInfo = '';
    if (employeeFilter) filterInfo += `Personel: ${employeeFilter} | `;
    if (dateFromFilter) filterInfo += `Baslangic: ${formatDate(dateFromFilter)} | `;
    if (dateToFilter) filterInfo += `Bitis: ${formatDate(dateToFilter)}`;
    
    if (filterInfo) {
        doc.setFontSize(10);
        doc.text(convertTurkishText(`Filtreler: ${filterInfo}`), 148, 42, { align: 'center' });
    }
    
    // Özet istatistikler
    const totalPersonel = new Set(filteredEvaluations.map(e => e.employeeName)).size;
    const totalEvaluations = filteredEvaluations.length;
    const averageScore = (filteredEvaluations.reduce((sum, e) => sum + parseFloat(e.averageScore), 0) / filteredEvaluations.length).toFixed(1);
    const highestScore = Math.max(...filteredEvaluations.map(e => parseFloat(e.averageScore))).toFixed(1);
    
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    const statsY = filterInfo ? 55 : 50;
    doc.text(convertTurkishText(`Toplam Personel: ${totalPersonel} | Toplam Degerlendirme: ${totalEvaluations} | Ortalama Puan: ${averageScore}/10 | En Yuksek Puan: ${highestScore}/10`), 148, statsY, { align: 'center' });
    
    // Tablo verileri hazırla
    const tableData = filteredEvaluations
        .sort((a, b) => new Date(b.evaluationDate) - new Date(a.evaluationDate))
        .map(evaluation => [
            convertTurkishText(evaluation.employeeName),
            convertTurkishText(evaluation.employeePosition),
            formatDate(evaluation.evaluationDate),
            `${evaluation.ratings.workQuality}/10`,
            `${evaluation.ratings.teamwork}/10`,
            `${evaluation.ratings.communication}/10`,
            `${evaluation.ratings.responsibility}/10`,
            `${evaluation.ratings.creativity}/10`,
            `${evaluation.averageScore}/10`
        ]);
    
    // Tablo oluştur
    doc.autoTable({
        head: [[
            convertTurkishText('Personel'), 
            convertTurkishText('Pozisyon'), 
            'Tarih', 
            convertTurkishText('Is Kalitesi'), 
            convertTurkishText('Takim Calis.'), 
            convertTurkishText('Iletisim'), 
            convertTurkishText('Sorumluluk'), 
            convertTurkishText('Yaraticilik'), 
            'Ortalama'
        ]],
        body: tableData,
        startY: statsY + 10,
        styles: {
            fontSize: 8,
            cellPadding: 2,
            lineColor: [200, 200, 200],
            lineWidth: 0.1,
            font: 'times'
        },
        headStyles: {
            fillColor: [102, 126, 234],
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            font: 'times'
        },
        alternateRowStyles: {
            fillColor: [248, 250, 252]
        },
        columnStyles: {
            0: { cellWidth: 25 }, // Personel
            1: { cellWidth: 25 }, // Pozisyon
            2: { cellWidth: 22 }, // Tarih
            3: { cellWidth: 18 }, // İş Kalitesi
            4: { cellWidth: 18 }, // Takım Çalışması
            5: { cellWidth: 18 }, // İletişim
            6: { cellWidth: 18 }, // Sorumluluk
            7: { cellWidth: 18 }, // Yaratıcılık
            8: { cellWidth: 18, fontStyle: 'bold' } // Ortalama
        },
        margin: { left: 15, right: 15 }
    });
    
    // Alt bilgi
    const pageHeight = doc.internal.pageSize.height;
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(convertTurkishText('Personel Degerlendirme Sistemi tarafindan olusturulmustur.'), 148, pageHeight - 10, { align: 'center' });
    
    // PDF'i kaydet
    const fileName = `personel_degerlendirme_raporu_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
    
    showSuccessModal('PDF raporu başarıyla indirildi!');
}

// Excel Export Fonksiyonu
function exportToExcel() {
    // Mevcut filtrelenmiş verileri al
    const employeeFilter = document.getElementById('filterEmployee').value;
    const dateFromFilter = document.getElementById('filterDateFrom').value;
    const dateToFilter = document.getElementById('filterDateTo').value;
    
    let filteredEvaluations = evaluations;
    
    if (employeeFilter) {
        filteredEvaluations = filteredEvaluations.filter(e => e.employeeName === employeeFilter);
    }
    
    if (dateFromFilter) {
        filteredEvaluations = filteredEvaluations.filter(e => e.evaluationDate >= dateFromFilter);
    }
    
    if (dateToFilter) {
        filteredEvaluations = filteredEvaluations.filter(e => e.evaluationDate <= dateToFilter);
    }
    
    if (filteredEvaluations.length === 0) {
        alert('Excel dosyası oluşturulacak veri bulunmamaktadır!');
        return;
    }
    
    // CSV formatında veri hazırla
    let csvContent = '\uFEFF'; // UTF-8 BOM for Turkish characters
    
    // Başlıklar
    csvContent += 'Personel Adı,Pozisyon,Değerlendirme Tarihi,İş Kalitesi,Takım Çalışması,İletişim,Sorumluluk,Yaratıcılık,Ortalama Puan,Yorumlar\n';
    
    // Veriler
    filteredEvaluations
        .sort((a, b) => new Date(b.evaluationDate) - new Date(a.evaluationDate))
        .forEach(evaluation => {
            const row = [
                `"${evaluation.employeeName}"`,
                `"${evaluation.employeePosition}"`,
                `"${formatDate(evaluation.evaluationDate)}"`,
                evaluation.ratings.workQuality,
                evaluation.ratings.teamwork,
                evaluation.ratings.communication,
                evaluation.ratings.responsibility,
                evaluation.ratings.creativity,
                evaluation.averageScore,
                `"${(evaluation.comments || '').replace(/"/g, '""')}"`
            ].join(',');
            csvContent += row + '\n';
        });
    
    // Dosya oluştur ve indir
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `personel_degerlendirme_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    showSuccessModal('Excel dosyası başarıyla indirildi!');
}

// Detaylı personel raporu PDF'i
function exportDetailedPersonnelReport() {
    if (evaluations.length === 0) {
        alert('Rapor oluşturulacak veri bulunmamaktadır!');
        return;
    }
    
    // Personel başına istatistikleri hesapla
    const personnelStats = {};
    evaluations.forEach(evaluation => {
        if (!personnelStats[evaluation.employeeName]) {
            personnelStats[evaluation.employeeName] = {
                name: evaluation.employeeName,
                position: evaluation.employeePosition,
                evaluations: [],
                totalScores: {
                    workQuality: [],
                    teamwork: [],
                    communication: [],
                    responsibility: [],
                    creativity: []
                }
            };
        }
        
        personnelStats[evaluation.employeeName].evaluations.push(evaluation);
        Object.keys(evaluation.ratings).forEach(key => {
            personnelStats[evaluation.employeeName].totalScores[key].push(evaluation.ratings[key]);
        });
    });
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    doc.setFont('times');
    
    // Başlık
    doc.setFontSize(18);
    doc.setTextColor(102, 126, 234);
    doc.text(convertTurkishText('Detayli Personel Degerlendirme Raporu'), 105, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(convertTurkishText(`Rapor Tarihi: ${new Date().toLocaleDateString('tr-TR')}`), 105, 28, { align: 'center' });
    
    let yPosition = 40;
    
    Object.values(personnelStats).forEach((personnel, index) => {
        if (yPosition > 250) {
            doc.addPage();
            yPosition = 20;
        }
        
        // Personel adı
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text(convertTurkishText(`${personnel.name} - ${personnel.position}`), 20, yPosition);
        yPosition += 8;
        
        // İstatistikler
        doc.setFontSize(10);
        const avgScores = {};
        Object.keys(personnel.totalScores).forEach(criterion => {
            const scores = personnel.totalScores[criterion];
            avgScores[criterion] = (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1);
        });
        
        doc.text(convertTurkishText(`Degerlendirme Sayisi: ${personnel.evaluations.length}`), 20, yPosition);
        yPosition += 5;
        doc.text(convertTurkishText(`Is Kalitesi Ort.: ${avgScores.workQuality}/10`), 20, yPosition);
        yPosition += 5;
        doc.text(convertTurkishText(`Takim Calismasi Ort.: ${avgScores.teamwork}/10`), 20, yPosition);
        yPosition += 5;
        doc.text(convertTurkishText(`Iletisim Ort.: ${avgScores.communication}/10`), 20, yPosition);
        yPosition += 5;
        doc.text(convertTurkishText(`Sorumluluk Ort.: ${avgScores.responsibility}/10`), 20, yPosition);
        yPosition += 5;
        doc.text(convertTurkishText(`Yaraticilik Ort.: ${avgScores.creativity}/10`), 20, yPosition);
        yPosition += 5;
        
        const overallAvg = (Object.values(avgScores).reduce((sum, score) => sum + parseFloat(score), 0) / Object.keys(avgScores).length).toFixed(1);
        doc.setFontSize(12);
        doc.setTextColor(102, 126, 234);
        doc.text(convertTurkishText(`Genel Ortalama: ${overallAvg}/10`), 20, yPosition);
        yPosition += 15;
        
        // Ayırıcı çizgi
        if (index < Object.keys(personnelStats).length - 1) {
            doc.setDrawColor(200, 200, 200);
            doc.line(20, yPosition - 5, 190, yPosition - 5);
            yPosition += 5;
        }
    });
    
    doc.save(`detayli_personel_raporu_${new Date().toISOString().split('T')[0]}.pdf`);
    showSuccessModal('Detaylı personel raporu başarıyla indirildi!');
}

// Görsel PDF Export (HTML2Canvas kullanarak)
async function exportVisualPDF() {
    try {
        showLoading(true);
        
        // Mevcut filtrelenmiş verileri al
        const employeeFilter = document.getElementById('filterEmployee').value;
        const dateFromFilter = document.getElementById('filterDateFrom').value;
        const dateToFilter = document.getElementById('filterDateTo').value;
        
        let filteredEvaluations = evaluations;
        
        if (employeeFilter) {
            filteredEvaluations = filteredEvaluations.filter(e => e.employeeName === employeeFilter);
        }
        
        if (dateFromFilter) {
            filteredEvaluations = filteredEvaluations.filter(e => e.evaluationDate >= dateFromFilter);
        }
        
        if (dateToFilter) {
            filteredEvaluations = filteredEvaluations.filter(e => e.evaluationDate <= dateToFilter);
        }
        
        if (filteredEvaluations.length === 0) {
            showSuccessModal('PDF oluşturulacak veri bulunmamaktadır!');
            return;
        }
        
        // Geçici HTML raporu oluştur
        const reportHTML = createPrintableReport(filteredEvaluations, {
            employeeFilter,
            dateFromFilter,
            dateToFilter
        });
        
        // Geçici div oluştur
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = reportHTML;
        tempDiv.style.position = 'absolute';
        tempDiv.style.left = '-9999px';
        tempDiv.style.top = '-9999px';
        tempDiv.style.width = '210mm';
        tempDiv.style.backgroundColor = 'white';
        tempDiv.style.fontFamily = 'Arial, sans-serif';
        tempDiv.style.fontSize = '12px';
        tempDiv.style.padding = '20px';
        
        document.body.appendChild(tempDiv);
        
        // HTML2Canvas ile görüntüye çevir
        const canvas = await html2canvas(tempDiv, {
            scale: 2,
            useCORS: true,
            backgroundColor: 'white',
            width: 794, // A4 genişliği
            height: 1123 // A4 yüksekliği
        });
        
        // Geçici div'i kaldır
        document.body.removeChild(tempDiv);
        
        // PDF oluştur
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = 210; // A4 genişliği mm
        const pageHeight = 295; // A4 yüksekliği mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        
        let position = 0;
        
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
        
        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }
        
        pdf.save(`gorsel_personel_raporu_${new Date().toISOString().split('T')[0]}.pdf`);
        showSuccessModal('Görsel PDF raporu başarıyla indirildi!');
        
    } catch (error) {
        console.error('Görsel PDF oluşturma hatası:', error);
        showSuccessModal('Görsel PDF oluşturulurken hata oluştu: ' + error.message);
    } finally {
        showLoading(false);
    }
}

// Yazdırılabilir HTML raporu oluşturma
function createPrintableReport(filteredEvaluations, filters) {
    const today = new Date().toLocaleDateString('tr-TR');
    const totalPersonel = new Set(filteredEvaluations.map(e => e.employeeName)).size;
    const totalEvaluations = filteredEvaluations.length;
    const averageScore = (filteredEvaluations.reduce((sum, e) => sum + parseFloat(e.averageScore), 0) / filteredEvaluations.length).toFixed(1);
    const highestScore = Math.max(...filteredEvaluations.map(e => parseFloat(e.averageScore))).toFixed(1);
    
    let filterInfo = '';
    if (filters.employeeFilter) filterInfo += `Personel: ${filters.employeeFilter} | `;
    if (filters.dateFromFilter) filterInfo += `Başlangıç: ${formatDate(filters.dateFromFilter)} | `;
    if (filters.dateToFilter) filterInfo += `Bitiş: ${formatDate(filters.dateToFilter)}`;
    
    const tableRows = filteredEvaluations
        .sort((a, b) => new Date(b.evaluationDate) - new Date(a.evaluationDate))
        .map(evaluation => `
            <tr>
                <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${evaluation.employeeName}</td>
                <td style="padding: 8px; border: 1px solid #ddd;">${evaluation.employeePosition}</td>
                <td style="padding: 8px; border: 1px solid #ddd;">${formatDate(evaluation.evaluationDate)}</td>
                <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${evaluation.ratings.workQuality}/10</td>
                <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${evaluation.ratings.teamwork}/10</td>
                <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${evaluation.ratings.communication}/10</td>
                <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${evaluation.ratings.responsibility}/10</td>
                <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${evaluation.ratings.creativity}/10</td>
                <td style="padding: 8px; border: 1px solid #ddd; text-align: center; font-weight: bold; background-color: #f8f9fa;">${evaluation.averageScore}/10</td>
            </tr>
        `).join('');
    
    return `
        <div style="max-width: 800px; margin: 0 auto; font-family: Arial, sans-serif;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #667eea; margin-bottom: 10px; font-size: 24px;">📊 Personel Değerlendirme Raporu</h1>
                <p style="color: #666; margin: 5px 0;">Rapor Tarihi: ${today}</p>
                ${filterInfo ? `<p style="color: #666; font-size: 14px;">Filtreler: ${filterInfo}</p>` : ''}
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 30px;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                    <h3 style="margin: 0 0 10px 0; font-size: 16px;">👥 Toplam Personel</h3>
                    <p style="font-size: 28px; font-weight: bold; margin: 0;">${totalPersonel}</p>
                </div>
                <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                    <h3 style="margin: 0 0 10px 0; font-size: 16px;">📝 Toplam Değerlendirme</h3>
                    <p style="font-size: 28px; font-weight: bold; margin: 0;">${totalEvaluations}</p>
                </div>
                <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                    <h3 style="margin: 0 0 10px 0; font-size: 16px;">⭐ Ortalama Puan</h3>
                    <p style="font-size: 28px; font-weight: bold; margin: 0;">${averageScore}/10</p>
                </div>
                <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                    <h3 style="margin: 0 0 10px 0; font-size: 16px;">🏆 En Yüksek Puan</h3>
                    <p style="font-size: 28px; font-weight: bold; margin: 0;">${highestScore}/10</p>
                </div>
            </div>
            
            <div style="background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
                    <thead>
                        <tr style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;">
                            <th style="padding: 12px 8px; text-align: left; font-weight: bold;">Personel</th>
                            <th style="padding: 12px 8px; text-align: left; font-weight: bold;">Pozisyon</th>
                            <th style="padding: 12px 8px; text-align: left; font-weight: bold;">Tarih</th>
                            <th style="padding: 12px 8px; text-align: center; font-weight: bold;">İş Kalitesi</th>
                            <th style="padding: 12px 8px; text-align: center; font-weight: bold;">Takım Çalışması</th>
                            <th style="padding: 12px 8px; text-align: center; font-weight: bold;">İletişim</th>
                            <th style="padding: 12px 8px; text-align: center; font-weight: bold;">Sorumluluk</th>
                            <th style="padding: 12px 8px; text-align: center; font-weight: bold;">Yaratıcılık</th>
                            <th style="padding: 12px 8px; text-align: center; font-weight: bold;">Ortalama</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
            </div>
            
            <div style="margin-top: 30px; text-align: center; color: #666; font-size: 12px;">
                <p>📊 Personel Değerlendirme Sistemi tarafından oluşturulmuştur.</p>
                <p>Bu rapor ${today} tarihinde otomatik olarak oluşturulmuştur.</p>
            </div>
        </div>
    `;
}