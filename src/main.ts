import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from 'nestjs-pino';
import { RequestIdInterceptor } from './common/interceptor/request-id.interceptor';
import { LoggingInterceptor } from './common/interceptor/logging.interceptor';
import { LoggerService } from './common/logger/logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: false });
  app.useLogger(app.get(Logger));

  const loggerService = app.get(LoggerService);
  app.useGlobalInterceptors(
    new RequestIdInterceptor(),
    new LoggingInterceptor(loggerService),
  );
  app.setGlobalPrefix('api/v1');

  await app.listen(process.env.PORT ?? 3000, () => {
    console.log(
      `API Gateway is running on port ==========> ${process.env.PORT ?? 3000}`,
    );
  });
}
bootstrap();
