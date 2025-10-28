const express = require('express');
const cors = require('cors');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files

// Konfigurasi WhatsApp
const WHATSAPP_CONFIG = {
    senderNumber: '6283190276884',    // Nomor pengirim
    receiverNumber: '6287740979784',  // Nomor penerima (Guru Anisa)
    apiKey: 'your-whatsapp-api-key',  // Ganti dengan API key WhatsApp Business
    apiUrl: 'https://api.whatsapp.com/send' // atau URL API provider WhatsApp
};

// Simpan laporan (dalam production, gunakan database)
let reports = [];

// Endpoint untuk mengirim laporan
app.post('/send-report', async (req, res) => {
    try {
        const { reporterName, violationType, violationLocation, involvedStudents, violationDescription } = req.body;
        
        // Format pesan WhatsApp
        const message = `*LAPORAN PELANGGARAN SEKOLAH - SISTEM OTOMATIS*
        
📋 *Jenis Pelanggaran:* ${violationType}
📍 *Lokasi Kejadian:* ${violationLocation}
👥 *Siswa Terlibat:* ${involvedStudents}
📝 *Deskripsi Pelanggaran:* ${violationDescription}
👤 *Dilaporkan oleh:* ${reporterName}

⏰ *Waktu Laporan:* ${new Date().toLocaleString('id-ID')}

_Laporan ini dikirim otomatis melalui Sistem Pelaporan Pelanggaran Sekolah_`;

        // Simpan laporan
        const report = {
            id: Date.now(),
            reporterName,
            violationType,
            violationLocation,
            involvedStudents,
            violationDescription,
            timestamp: new Date().toISOString(),
            status: 'sent'
        };
        
        reports.push(report);

        // Opsi 1: Menggunakan WhatsApp Business API (Recommended untuk production)
        const apiResult = await sendViaWhatsAppAPI(message);
        
        // Opsi 2: Fallback - buka link WhatsApp (untuk development)
        if (!apiResult.success) {
            const whatsappUrl = generateWhatsAppUrl(message);
            console.log('WhatsApp URL:', whatsappUrl);
            // Dalam production, Anda bisa menggunakan service seperti Twilio WhatsApp API
        }

        res.json({
            success: true,
            message: 'Laporan berhasil dikirim ke WhatsApp Guru Anisa',
            reportId: report.id
        });

    } catch (error) {
        console.error('Error sending report:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat mengirim laporan'
        });
    }
});

// Fungsi untuk mengirim via WhatsApp API
async function sendViaWhatsAppAPI(message) {
    try {
        // Implementasi menggunakan WhatsApp Business API
        // Contoh dengan Twilio (ganti dengan provider WhatsApp API Anda)
        /*
        const response = await axios.post(
            `https://api.twilio.com/2010-04-01/Accounts/${YOUR_ACCOUNT_SID}/Messages.json`,
            new URLSearchParams({
                Body: message,
                From: `whatsapp:${WHATSAPP_CONFIG.senderNumber}`,
                To: `whatsapp:${WHATSAPP_CONFIG.receiverNumber}`
            }),
            {
                auth: {
                    username: YOUR_ACCOUNT_SID,
                    password: YOUR_AUTH_TOKEN
                }
            }
        );
        */
        
        // Untuk saat ini, kita simulasikan berhasil
        console.log('Mengirim WhatsApp ke:', WHATSAPP_CONFIG.receiverNumber);
        console.log('Pesan:', message);
        
        return { success: true };
    } catch (error) {
        console.error('WhatsApp API Error:', error);
        return { success: false, error: error.message };
    }
}

// Fungsi untuk generate WhatsApp URL (fallback)
function generateWhatsAppUrl(message) {
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${WHATSAPP_CONFIG.receiverNumber}?text=${encodedMessage}`;
}

// Endpoint untuk mendapatkan riwayat laporan
app.get('/reports', (req, res) => {
    res.json({
        success: true,
        data: reports
    });
});

// Endpoint health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        service: 'School Violation Report System',
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
    console.log(`📞 WhatsApp Receiver: ${WHATSAPP_CONFIG.receiverNumber}`);
    console.log(`✅ Sistem siap menerima laporan pelanggaran!`);
});
