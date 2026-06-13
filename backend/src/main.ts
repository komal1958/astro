import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { applyAppGlobals } from './common/bootstrap/app-bootstrap';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  applyAppGlobals(app);

  app.enableCors({
    origin: configService.get<string>('cors.origin'),
    credentials: true,
  });

  const port = configService.get<number>('port') ?? 3001;
  await app.listen(port);
}
void bootstrap();
