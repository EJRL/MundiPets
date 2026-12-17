
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly resend: Resend;

  constructor() {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      throw new Error('Falta configurar RESEND_API_KEY en el archivo .env');
    }

    this.resend = new Resend(apiKey);
  }

  async enviarCodigoRecuperacion(email: string, codigo: string) {
    try {
      const { data, error } = await this.resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'MundiPets <onboarding@resend.dev>',
        to: [email],
        subject: 'Código de recuperación de contraseña - MundiPets',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; color: #333;">
            <h2 style="color: #16a34a;">MundiPets</h2>
            <h3>Recuperación de contraseña</h3>
            <p>Hemos recibido una solicitud para restablecer tu contraseña.</p>
            <p>Tu código de verificación es:</p>
            <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 18px; background: #f0fdf4; text-align: center; border-radius: 10px;">
              ${codigo}
            </div>
            <p>Este código vence en 5 minutos y solo puede utilizarse una vez.</p>
            <p>Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
            <hr />
            <small>Mensaje automático de MundiPets. No respondas a este correo.</small>
          </div>
        `,
      });

      if (error) {
        console.error('Error de Resend:', error);
        throw new InternalServerErrorException(
          'No se pudo enviar el correo de recuperación.',
        );
      }

      return data;
    } catch (error) {
      if (error instanceof InternalServerErrorException) {
        throw error;
      }

      console.error('Error enviando correo:', error);

      throw new InternalServerErrorException(
        'Ocurrió un error al enviar el correo de recuperación.',
      );
    }
  }
}
