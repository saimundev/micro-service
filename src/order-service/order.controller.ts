import {
  Body,
  Controller,
  Get,
  Inject,
  OnModuleInit,
  Post,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { KAFKA_SERVICES } from 'src/common/constant/services.constant';

@Controller('/order')
export class OrderController implements OnModuleInit {
  constructor(
    @Inject(KAFKA_SERVICES.ORDER) private readonly orderClient: ClientKafka,
  ) {}

  async onModuleInit() {
    this.orderClient.subscribeToResponseOf('order_created');
    await this.orderClient.connect();
  }

  @Post()
  async createOrder(@Body() orderData) {
    console.log('orderData', orderData);
    return await firstValueFrom(
      this.orderClient.send('order_created', orderData),
    );
  }

  @Get()
  getOrders() {
    return { message: 'List of orders' };
  }
}
