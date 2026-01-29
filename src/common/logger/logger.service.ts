import { Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';

export interface LogContext {
  requestId?: string;
  service?: string;
  action?: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class LoggerService {
  private readonly serviceName = 'ApiGateway';

  constructor(private readonly pino: PinoLogger) {}

  private buildLogObject(level: string, message: string, context?: LogContext) {
    return {
      service: context?.service ?? this.serviceName,
      action: context?.action ?? 'unknown',
      requestId: context?.requestId,
      metadata: context?.metadata,
      message,
    };
  }

  info(message: string, context?: LogContext) {
    this.pino.info(this.buildLogObject('info', message, context));
  }

  debug(message: string, context?: LogContext) {
    this.pino.debug(this.buildLogObject('debug', message, context));
  }

  warn(message: string, context?: LogContext) {
    this.pino.warn(this.buildLogObject('warn', message, context));
  }

  error(message: string, context?: LogContext, error?: unknown) {
    const logObj: any = this.buildLogObject('error', message, context);
    if (error instanceof Error) {
      logObj.metadata = {
        ...logObj.metadata,
        error: { name: error.name, message: error.message, stack: error.stack },
      };
    } else if (error) {
      logObj.metadata = { ...logObj.metadata, error };
    }
    this.pino.error(logObj);
  }
}
