import { Controller, Get, Post, Put } from '@nestjs/common';

@Controller('/product')
export class ProductController {
  @Post()
  addProduct() {
    return { message: 'Add product endpoint' };
  }

  @Get()
  getAllProducts() {
    return { message: 'Get all products endpoint' };
  }

  @Put()
  updateProduct() {
    return { message: 'Update product endpoint' };
  }
}
