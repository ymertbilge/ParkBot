const nodemailer = require('nodemailer');
const config = require('../config');
const logger = require('../utils/logger');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.secure, // true for 465, false for other ports
      auth: {
        user: config.email.user,
        pass: config.email.password
      }
    });

    // Verify connection
    if (config.env !== 'test') {
      this.verifyConnection();
    }
  }

  async verifyConnection() {
    try {
      await this.transporter.verify();
      logger.info('Email service is ready');
    } catch (error) {
      logger.error('Email service connection failed:', error);
    }
  }

  async sendEmail(to, subject, html, text = null) {
    try {
      const mailOptions = {
        from: `"${config.email.from.name}" <${config.email.from.address}>`,
        to,
        subject,
        html,
        text: text || html.replace(/<[^>]*>/g, '') // Strip HTML for text version
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`Email sent to ${to}: ${info.messageId}`);
      return info;
    } catch (error) {
      logger.error(`Failed to send email to ${to}:`, error);
      throw error;
    }
  }

  // Booking confirmation email
  async sendBookingConfirmation(booking, user) {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
          .detail-label { font-weight: bold; color: #666; }
          .detail-value { color: #333; }
          .price { font-size: 24px; font-weight: bold; color: #667eea; text-align: center; margin: 20px 0; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px auto; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Rezervasyonunuz Onaylandı!</h1>
          </div>
          <div class="content">
            <p>Merhaba ${user.firstName || user.name},</p>
            <p>Rezervasyonunuz başarıyla oluşturuldu. Detaylar aşağıdaki gibidir:</p>
            
            <div class="booking-details">
              <h3>Rezervasyon Detayları</h3>
              <div class="detail-row">
                <span class="detail-label">Rezervasyon No:</span>
                <span class="detail-value">#${booking.id}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Otopark:</span>
                <span class="detail-value">${booking.parkingSpot?.name || 'Otopark'}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Adres:</span>
                <span class="detail-value">${booking.parkingSpot?.address || 'Adres bilgisi yok'}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Giriş Tarihi:</span>
                <span class="detail-value">${new Date(booking.startTime).toLocaleString('tr-TR')}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Çıkış Tarihi:</span>
                <span class="detail-value">${new Date(booking.endTime).toLocaleString('tr-TR')}</span>
              </div>
              ${booking.vehiclePlate ? `
              <div class="detail-row">
                <span class="detail-label">Araç Plakası:</span>
                <span class="detail-value">${booking.vehiclePlate}</span>
              </div>
              ` : ''}
            </div>

            <div class="price">
              Toplam Tutar: ₺${booking.totalPrice}
            </div>

            <div style="text-align: center;">
              <a href="${config.app.url}/dashboard/bookings" class="button">Rezervasyonlarımı Görüntüle</a>
            </div>

            <p><strong>Önemli Notlar:</strong></p>
            <ul>
              <li>Rezervasyonunuzu başlangıç saatinden 2 saat öncesine kadar ücretsiz iptal edebilirsiniz.</li>
              <li>Otopark girişinde rezervasyon numaranızı göstermeniz yeterlidir.</li>
              <li>Herhangi bir sorun yaşamanız durumunda 7/24 destek hattımızı arayabilirsiniz.</li>
            </ul>

            <p>İyi yolculuklar dileriz! 🚗</p>
            <p>ParkBot Ekibi</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} ParkBot. Tüm hakları saklıdır.</p>
            <p>Bu bir otomatik emaildir, lütfen yanıtlamayın.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      user.email,
      `Rezervasyonunuz Onaylandı - #${booking.id}`,
      html
    );
  }

  // Booking cancellation email
  async sendBookingCancellation(booking, user) {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #ef4444; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px auto; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Rezervasyonunuz İptal Edildi</h1>
          </div>
          <div class="content">
            <p>Merhaba ${user.firstName || user.name},</p>
            <p>Rezervasyon numarası <strong>#${booking.id}</strong> iptal edilmiştir.</p>
            <p><strong>İade Tutarı:</strong> ₺${booking.totalPrice}</p>
            <p>İade işlemi 3-5 iş günü içerisinde tamamlanacaktır.</p>
            <div style="text-align: center;">
              <a href="${config.app.url}/search" class="button">Yeni Rezervasyon Yap</a>
            </div>
            <p>ParkBot Ekibi</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} ParkBot. Tüm hakları saklıdır.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      user.email,
      `Rezervasyon İptali - #${booking.id}`,
      html
    );
  }

  // Booking reminder email (1 hour before)
  async sendBookingReminder(booking, user) {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f59e0b; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px auto; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⏰ Rezervasyon Hatırlatması</h1>
          </div>
          <div class="content">
            <p>Merhaba ${user.firstName || user.name},</p>
            <p>Rezervasyonunuz 1 saat sonra başlayacak:</p>
            <p><strong>${booking.parkingSpot?.name}</strong></p>
            <p>Giriş Saati: <strong>${new Date(booking.startTime).toLocaleString('tr-TR')}</strong></p>
            <div style="text-align: center;">
              <a href="${config.app.url}/dashboard/bookings" class="button">Rezervasyon Detayları</a>
            </div>
            <p>İyi yolculuklar! 🚗</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      user.email,
      `Rezervasyon Hatırlatması - #${booking.id}`,
      html
    );
  }

  // Welcome email
  async sendWelcomeEmail(user) {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px auto; }
          .feature { background: white; padding: 15px; margin: 10px 0; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Hoş Geldiniz! 🎉</h1>
          </div>
          <div class="content">
            <p>Merhaba ${user.firstName || user.name},</p>
            <p>ParkBot'a hoş geldiniz! Türkiye'nin en büyük otopark paylaşım platformuna katıldığınız için teşekkür ederiz.</p>
            
            <h3>Neler Yapabilirsiniz?</h3>
            <div class="feature">
              <strong>🔍 Otopark Arayın</strong>
              <p>10,000+ otopark arasından size en uygun olanı bulun</p>
            </div>
            <div class="feature">
              <strong>📅 Anında Rezervasyon</strong>
              <p>Birkaç tıklamayla rezervasyonunuzu oluşturun</p>
            </div>
            <div class="feature">
              <strong>💳 Güvenli Ödeme</strong>
              <p>3D Secure ile güvenli ödeme yapın</p>
            </div>
            <div class="feature">
              <strong>⭐ Değerlendirme</strong>
              <p>Diğer kullanıcıların yorumlarını okuyun</p>
            </div>

            <div style="text-align: center;">
              <a href="${config.app.url}/search" class="button">Hemen Otopark Ara</a>
            </div>

            <p>Herhangi bir sorunuz olursa ${config.support.supportEmail} adresinden bize ulaşabilirsiniz.</p>
            <p>İyi günler dileriz!</p>
            <p>ParkBot Ekibi</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      user.email,
      'ParkBot\'a Hoş Geldiniz! 🎉',
      html
    );
  }

  // Password reset email
  async sendPasswordResetEmail(user, resetToken) {
    const resetUrl = `${config.app.url}/reset-password?token=${resetToken}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #667eea; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px auto; }
          .warning { background: #fef3c7; padding: 15px; border-left: 4px solid #f59e0b; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Şifre Sıfırlama</h1>
          </div>
          <div class="content">
            <p>Merhaba ${user.firstName || user.name},</p>
            <p>Şifrenizi sıfırlamak için bir istek aldık. Aşağıdaki butona tıklayarak yeni şifrenizi oluşturabilirsiniz:</p>
            
            <div style="text-align: center;">
              <a href="${resetUrl}" class="button">Şifremi Sıfırla</a>
            </div>

            <div class="warning">
              <strong>⚠️ Önemli:</strong> Bu link 1 saat boyunca geçerlidir. Eğer şifre sıfırlama talebinde bulunmadıysanız, bu emaili görmezden gelebilirsiniz.
            </div>

            <p>Link çalışmıyorsa aşağıdaki adresi tarayıcınıza kopyalayın:</p>
            <p style="word-break: break-all; color: #667eea;">${resetUrl}</p>

            <p>ParkBot Ekibi</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      user.email,
      'Şifre Sıfırlama Talebi',
      html
    );
  }
}

module.exports = new EmailService();

