import { Global, Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { KAFKA_SERVICES } from '../constant/services.constant';

@Global()
@Module({
  imports: [
    ClientsModule.register([
      {
        name: KAFKA_SERVICES.AUTH,
        transport: Transport.KAFKA,
        options: {
          client: {
            brokers: [process.env.KAFKA_BROKER || 'kafka:9092'],
            clientId: 'api-gateway-auth',
          },
          consumer: {
            groupId: 'api-gateway-auth-client',
            allowAutoTopicCreation: true,
          },
        },
      },
      {
        name: KAFKA_SERVICES.USER,
        transport: Transport.KAFKA,
        options: {
          client: {
            brokers: [process.env.KAFKA_BROKER || 'kafka:9092'],
            clientId: 'api-gateway-user',
          },
          consumer: {
            groupId: 'api-gateway-user-client',
            allowAutoTopicCreation: true,
          },
        },
      },
      {
        name: KAFKA_SERVICES.ORDER,
        transport: Transport.KAFKA,
        options: {
          client: {
            brokers: [process.env.KAFKA_BROKER || 'kafka:9092'],
          },
          consumer: {
            groupId: 'api-gateway-order-client',
            allowAutoTopicCreation: true,
          },
        },
      },
      {
        name: KAFKA_SERVICES.PRODUCT,
        transport: Transport.KAFKA,
        options: {
          client: {
            brokers: [process.env.KAFKA_BROKER || 'kafka:9092'],
          },
          consumer: {
            groupId: 'api-gateway-product-client',
            allowAutoTopicCreation: true,
          },
        },
      },
      {
        name: KAFKA_SERVICES.NOTIFICATION,
        transport: Transport.KAFKA,
        options: {
          client: {
            brokers: [process.env.KAFKA_BROKER || 'kafka:9092'],
          },
          consumer: {
            groupId: 'api-gateway-notification-client',
            allowAutoTopicCreation: true,
          },
        },
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class KafkaModule {}
