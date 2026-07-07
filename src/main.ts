import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Enable input validation globally
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    })
  );

  // Setup Swagger API documentation
  const config = new DocumentBuilder()
    .setTitle('Martyard API')
    .setDescription('Enterprise SaaS Directory and Management System API documentation')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Start the server
  const port = process.env.PORT || 5000;
  await app.listen(port);
  console.log(`\n======================================`);
  console.log(` Martyard API listening on port ${port}`);
  console.log(` Swagger Docs available at http://localhost:${port}/api/docs`);
  console.log(`======================================\n`);
}
bootstrap();
