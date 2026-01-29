import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { CustomLoggerModule } from 'src/common/logger/logger.module';

@Module({
  imports: [CustomLoggerModule],
  controllers: [AuthController],
})
export class AuthModule {}
