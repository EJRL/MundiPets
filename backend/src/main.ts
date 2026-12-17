
import 'dotenv/config';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Configuración para obtener la IP detrás del proxy de Render
  app.getHttpAdapter()
    .getInstance()
    .set('trust proxy', 1);

  // VALIDACIONES GLOBALES
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // CONFIGURACIÓN CORS
  app.enableCors({
    origin: [
      'http://localhost:5173',
      'http://localhost:5174',
      'https://mundi-pets.vercel.app',
    ],
    credentials: true,
  });

  // CONFIGURACIÓN DE SWAGGER
  const configuracionSwagger = new DocumentBuilder()
    .setTitle('API MundiPets')
    .setDescription(
      'Documentación de los endpoints del sistema MundiPets.',
    )
    .setVersion('1.0')
    .build();

  const documentoSwagger = SwaggerModule.createDocument(
    app,
    configuracionSwagger,
  );

  SwaggerModule.setup('api', app, documentoSwagger);

  // INICIAR SERVIDOR
  await app.listen(process.env.PORT ?? 3000);

  console.log(
    'Backend MundiPets funcionando correctamente.',
  );

  console.log(
    'Documentación Swagger disponible en /api',
  );
}

void bootstrap();
