package com.integrado2.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetEmail(String toEmail, String token) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Recuperación de contraseña - Integrado2");

            String resetUrl = frontendUrl + "/reset-password.html?token=" + token;
            String html = "<div style=\"font-family:Arial,sans-serif;max-width:600px;margin:auto;\">"
                    + "<h2 style=\"color:#142243;\">Recuperación de contraseña</h2>"
                    + "<p>Has solicitado restablecer tu contraseña.</p>"
                    + "<p>Haz clic en el siguiente botón para continuar:</p>"
                    + "<a href=\"" + resetUrl + "\" style=\"display:inline-block;padding:12px 24px;"
                    + "background:#142243;color:#fff;text-decoration:none;border-radius:0 30px 30px 0;\">"
                    + "Restablecer contraseña</a>"
                    + "<p style=\"margin-top:20px;color:#888;\">Este enlace expira en <strong>1 hora</strong>.</p>"
                    + "<p style=\"color:#888;\">Si no solicitaste este cambio, ignora este correo.</p>"
                    + "</div>";

            helper.setText(html, true);
            mailSender.send(message);
        } catch (Exception e) {
            throw new RuntimeException("Error al enviar el correo de recuperación: " + e.getMessage(), e);
        }
    }
}
