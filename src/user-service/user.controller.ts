import {
  Body,
  Controller,
  Inject,
  OnModuleInit,
  Post,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { KAFKA_SERVICES } from 'src/common/constant/services.constant';

@Controller('/user')
export class UserController implements OnModuleInit {
  constructor(
    @Inject(KAFKA_SERVICES.USER)
    private readonly userClient: ClientKafka,
  ) {}

  async onModuleInit() {
    this.userClient.subscribeToResponseOf('update_profile');
    await this.userClient.connect();
  }

  @Post('/update-profile')
  async updateProfile(@Body() updateData) {
    return await firstValueFrom(
      this.userClient.send('update_profile', updateData),
    );
  }
}
