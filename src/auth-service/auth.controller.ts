import {
  Controller,
  Inject,
  Post,
  OnModuleInit,
  Body,
  Get,
  Req,
  HttpException,
  HttpStatus,
  UsePipes,
} from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';
import { KAFKA_SERVICES } from 'src/common/constant/services.constant';
import { LoggerService, LogContext } from 'src/common/logger/logger.service';
import { CreateUserDto } from './dto/create-user.dto';
import { SignInDto } from './dto/signin.dto';

@Controller('/auth')
export class AuthController implements OnModuleInit {
  constructor(
    @Inject(KAFKA_SERVICES.AUTH)
    private readonly authClient: ClientKafka,
    private readonly logger: LoggerService,
  ) {}

  async onModuleInit() {
    this.logger.debug('Initializing Auth Controller', {
      action: 'onModuleInit',
    });
    this.authClient.subscribeToResponseOf('create_user');
    this.authClient.subscribeToResponseOf('signin');
    this.authClient.subscribeToResponseOf('get_all_users');
    await this.authClient.connect();
    this.logger.info('Auth Controller initialized successfully', {
      action: 'onModuleInit',
    });
  }

  @Get('/health')
  healthCheck(@Req() req) {
    const context: LogContext = {
      requestId: req.headers['x-request-id'],
      action: 'health_check',
    };
    this.logger.info('Health check endpoint called', context);
    return { status: 'Auth service is healthy' };
  }

  @Post('/signup')
  async signUp(@Body() signUpData: CreateUserDto, @Req() req) {
    const requestId = req.headers['x-request-id'];
    const context: LogContext = {
      requestId,
      action: 'signup',
      metadata: { email: signUpData.email },
    };
    this.logger.info('Signup request receivedD', context);
    try {
      const result = await firstValueFrom(
        this.authClient.send('create_user', signUpData),
      );

      this.logger.info('Signup request forwarded', context);

      return {
        success: true,
        message: 'User registered successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error('Signup failed at gateway', context, error);
    }
  }

  @Post('/signin')
  @UsePipes(ZodValidationPipe)
  async signIn(@Body() signInData: SignInDto, @Req() req) {
    const requestId = req.headers['x-request-id'];
    const context: LogContext = {
      requestId,
      action: 'signin',
      metadata: { email: signInData.email },
    };

    try {
      this.logger.debug('Request received', {
        ...context,
        metadata: { ...context.metadata, data: signInData },
      });

      const result = await firstValueFrom(
        this.authClient
          .send('signin', {
            ...signInData,
            requestId, // Pass requestId to microservice
          })
          .pipe(timeout(5000)),
      );

      this.logger.info('Signin successful', {
        ...context,
        metadata: { ...context.metadata, response: result },
      });

      return {
        success: true,
        message: 'User signed in successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error('Signin failed', context, error);
      throw new HttpException(
        error.message || 'Signin failed',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('users')
  async getAllUsers(@Req() req) {
    const requestId = req.headers['x-request-id'];
    const context: LogContext = {
      requestId,
      action: 'get_all_users',
    };

    try {
      this.logger.debug('Request received', {
        ...context,
      });

      const result = await firstValueFrom(
        this.authClient.send('get_all_users', {}),
      );

      this.logger.info('Get all users successful', {
        ...context,
        metadata: { ...context.metadata, response: result },
      });

      return {
        success: true,
        data: result,
      };
    } catch (error) {
      this.logger.error('Get all users failed', context, error);
      throw new HttpException(
        error.message || 'Get all users failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
