import { Module } from '@nestjs/common';
import { AuthModule } from './auth-service/auth.module';
import { UserModule } from './user-service/user.module';
import { ProductModule } from './product-service/product.module';
import { OrderModule } from './order-service/order.module';
import { NotificationModule } from './notification-service/notification.module';
import { KafkaModule } from './common/kafka/kafka.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import { CustomLoggerModule } from './common/logger/logger.module';
import pino from 'pino';
import * as fs from 'fs';
import * as path from 'path';

const logDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        autoLogging: false,
        transport:
          process.env.NODE_ENV === 'development'
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  translateTime: 'SYS:dd-mm-yyyy HH:MM:ss',
                  singleLine: true,
                },
              }
            : undefined,
        stream: pino.destination(path.join(logDir, 'api-gateway.log')),
      },
    }),
    CustomLoggerModule,
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    KafkaModule,
    AuthModule,
    UserModule,
    ProductModule,
    OrderModule,
    NotificationModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
