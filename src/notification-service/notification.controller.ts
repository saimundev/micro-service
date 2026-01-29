import { Controller, Get, Post } from '@nestjs/common';

@Controller('/notifications')
export class NotificationController {
  @Post('/send')
  sendNotification() {
    return { message: 'Notification sent endpoint' };
  }

  @Get()
  getNotifications() {
    return { message: 'Get notifications endpoint' };
  }
}
