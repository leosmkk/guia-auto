import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { DownstreamExceptionFilter } from './shared/http/downstream-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new DownstreamExceptionFilter());
  app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('Guia Auto — BFF')
    .setDescription(
      'Backend for Frontend. Entrada única do microfrontend (atrás do AWS API Gateway). ' +
        'Faz proxy dos CRUDs e agrega MongoDB + Azure SQL + Azure Function em GET /api/aggregated-data.',
    )
    .setVersion('1.0')
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));

  const porta = process.env.PORT ?? 3000;
  await app.listen(porta);
  console.log(`BFF rodando em http://localhost:${porta} — Swagger em /docs`);
}
bootstrap();
