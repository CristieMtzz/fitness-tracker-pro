import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendPasswordResetEmailParams {
  to: string;
  resetToken: string;
  userName?: string;
}

export async function sendPasswordResetEmail({ to, resetToken, userName }: SendPasswordResetEmailParams) {
  const resetUrl = `${process.env.VITE_APP_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
  
  const htmlContent = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Recuperación de Contraseña</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #000000;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #000000;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #0a0a0a; border: 1px solid #1a1a1a; border-radius: 8px;">
          <!-- Header -->
          <tr>
            <td align="center" style="padding: 40px 40px 20px 40px;">
              <h1 style="margin: 0; color: #D4AF37; font-size: 28px; font-weight: 600; letter-spacing: 1px;">
                RECUPERACIÓN DE CONTRASEÑA
              </h1>
            </td>
          </tr>
          
          <!-- Divider -->
          <tr>
            <td align="center" style="padding: 0 40px;">
              <div style="height: 1px; background: linear-gradient(90deg, transparent, #D4AF37, transparent);"></div>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 30px 40px;">
              <p style="margin: 0 0 20px 0; color: #e0e0e0; font-size: 16px; line-height: 1.6;">
                ${userName ? `Hola <strong style="color: #D4AF37;">${userName}</strong>,` : 'Hola,'}
              </p>
              <p style="margin: 0 0 20px 0; color: #c0c0c0; font-size: 15px; line-height: 1.6;">
                Recibimos una solicitud para restablecer la contraseña de tu cuenta en <strong style="color: #D4AF37;">Fitness Tracker Pro</strong>.
              </p>
              <p style="margin: 0 0 30px 0; color: #c0c0c0; font-size: 15px; line-height: 1.6;">
                Haz clic en el botón de abajo para crear una nueva contraseña. Este enlace es válido por <strong style="color: #D4AF37;">15 minutos</strong>.
              </p>
              
              <!-- Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 20px 0;">
                    <a href="${resetUrl}" style="display: inline-block; padding: 16px 40px; background-color: #D4AF37; color: #000000; text-decoration: none; font-size: 16px; font-weight: 600; border-radius: 4px; letter-spacing: 0.5px;">
                      RESTABLECER CONTRASEÑA
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="margin: 30px 0 0 0; color: #808080; font-size: 14px; line-height: 1.6;">
                Si no solicitaste este cambio, puedes ignorar este correo de forma segura.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td align="center" style="padding: 20px 40px 40px 40px; border-top: 1px solid #1a1a1a;">
              <p style="margin: 0; color: #606060; font-size: 13px; line-height: 1.5;">
                © ${new Date().getFullYear()} Fitness Tracker Pro. Todos los derechos reservados.
              </p>
              <p style="margin: 10px 0 0 0; color: #606060; font-size: 12px;">
                Este es un correo automático, por favor no respondas a este mensaje.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const textContent = `
Recuperación de Contraseña - Fitness Tracker Pro

${userName ? `Hola ${userName},` : 'Hola,'}

Recibimos una solicitud para restablecer la contraseña de tu cuenta en Fitness Tracker Pro.

Para crear una nueva contraseña, visita el siguiente enlace (válido por 15 minutos):
${resetUrl}

Si no solicitaste este cambio, puedes ignorar este correo de forma segura.

© ${new Date().getFullYear()} Fitness Tracker Pro. Todos los derechos reservados.
  `;

  try {
    const { data, error } = await resend.emails.send({
      from: 'Fitness Tracker Pro <noreply@thehiddencode.com.mx>',
      to: [to],
      subject: 'Recuperación de Contraseña - Fitness Tracker Pro',
      html: htmlContent,
      text: textContent,
    });

    if (error) {
      console.error('[Email] Error sending password reset email:', error);
      return { success: false, error };
    }

    console.log('[Email] Password reset email sent successfully:', data);
    return { success: true, data };
  } catch (error) {
    console.error('[Email] Exception sending password reset email:', error);
    return { success: false, error };
  }
}
