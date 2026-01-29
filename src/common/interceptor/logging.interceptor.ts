import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LoggerService } from '../logger/logger.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: LoggerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const { method, url } = req;
    const requestId = req.headers['x-request-id'];

    this.logger.info(`Incoming Request: ${method} ${url}`, {
      requestId,
      action: 'request_received',
      metadata: { method, url },
    });

    const now = Date.now();
    return next.handle().pipe(
      tap(() => {
        const res = context.switchToHttp().getResponse();
        const statusCode = res.statusCode;
        const duration = Date.now() - now;

        this.logger.info(
          `Request Completed: ${method} ${url} - ${statusCode}`,
          {
            requestId,
            action: 'request_completed',
            metadata: { method, url, statusCode, duration: `${duration}ms` },
          },
        );
      }),
    );
  }
}
