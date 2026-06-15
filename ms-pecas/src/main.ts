import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { DomainExceptionFilter } from './shared/http/domain-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new DomainExceptionFilter());
  app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('Guia Auto — MS Peças')
    .setDescription(
      'Microserviço de catálogo de peças automotivas. MongoDB Atlas (Database per Service), ' +
        'Clean Architecture, Vertical Slice e consumo do evento pedido.criado via Azure Service Bus (EDA).',
    )
    .setVersion('1.0')
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));

  const porta = process.env.PORT ?? 3001;
  await app.listen(porta);
  console.log(`MS Peças rodando em http://localhost:${porta} — Swagger em /docs`);
}
bootstrap();
