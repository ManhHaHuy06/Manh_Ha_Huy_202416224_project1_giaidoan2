import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { checkCsrf, readSession } from '../auth/browser-security';
import { CatalogFilter, CategoryCreate, CategoryUpdate, MovementInput, PriceInput, ProductInput } from './dto';
import { InventoryService } from './inventory.service';

@ApiTags('Catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly inventory: InventoryService) {}

  @Get('categories')
  categories() { return this.inventory.publicCategories(); }

  @Get('products')
  products(@Query() filter: CatalogFilter) { return this.inventory.publicProducts(filter); }

  @Get('products/:id')
  product(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.inventory.publicProduct(id);
  }
}

@ApiTags('Inventory')
@ApiCookieAuth()
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  @Get('categories')
  categories(@Req() req: Request) { return this.inventory.categories(readSession(req)); }

  @Post('categories')
  createCategory(@Req() req: Request, @Body() body: CategoryCreate) {
    checkCsrf(req);
    return this.inventory.createCategory(readSession(req), body);
  }

  @Patch('categories/:id')
  @HttpCode(204)
  updateCategory(@Req() req: Request, @Param('id', new ParseUUIDPipe({ version: '4' })) id: string, @Body() body: CategoryUpdate) {
    checkCsrf(req);
    return this.inventory.updateCategory(readSession(req), id, body);
  }

  @Get('products')
  products(@Req() req: Request) { return this.inventory.products(readSession(req)); }

  @Post('products')
  createProduct(@Req() req: Request, @Body() body: ProductInput) {
    checkCsrf(req);
    return this.inventory.saveProduct(readSession(req), body);
  }

  @Patch('products/:id')
  updateProduct(@Req() req: Request, @Param('id', new ParseUUIDPipe({ version: '4' })) id: string, @Body() body: ProductInput) {
    checkCsrf(req);
    return this.inventory.saveProduct(readSession(req), body, id);
  }

  @Patch('products/:id/price')
  @HttpCode(204)
  changePrice(@Req() req: Request, @Param('id', new ParseUUIDPipe({ version: '4' })) id: string, @Body() body: PriceInput) {
    checkCsrf(req);
    return this.inventory.changePrice(readSession(req), id, body.price);
  }

  @Get('products/:id/movements')
  history(@Req() req: Request, @Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.inventory.history(readSession(req), id);
  }

  @Post('products/:id/movements')
  move(@Req() req: Request, @Param('id', new ParseUUIDPipe({ version: '4' })) id: string, @Body() body: MovementInput) {
    checkCsrf(req);
    return this.inventory.move(readSession(req), id, body);
  }
}
