import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { checkCsrf, readSession } from '../auth/browser-security';
import { AddressInput, MemberSearch, ProfileInput, Registration, StaffCreate, StaffInput, StatusInput } from './dto';
import { MembershipService } from './membership.service';

@ApiTags('Membership')
@Controller('members')
export class MembersController {
  constructor(private readonly membership: MembershipService) {}

  @Post('register')
  register(@Req() req: Request, @Body() body: Registration) {
    checkCsrf(req);
    return this.membership.register(body);
  }

  @Get('me')
  @ApiCookieAuth()
  profile(@Req() req: Request) { return this.membership.ownProfile(readSession(req)); }

  @Patch('me')
  @ApiCookieAuth()
  @HttpCode(204)
  changeProfile(@Req() req: Request, @Body() body: ProfileInput) {
    checkCsrf(req);
    return this.membership.changeProfile(readSession(req),body);
  }

  @Get('me/addresses')
  @ApiCookieAuth()
  addresses(@Req() req: Request) { return this.membership.addresses(readSession(req)); }

  @Post('me/addresses')
  @ApiCookieAuth()
  createAddress(@Req() req: Request, @Body() body: AddressInput) {
    checkCsrf(req);
    return this.membership.saveAddress(readSession(req),body);
  }

  @Patch('me/addresses/:id')
  @ApiCookieAuth()
  updateAddress(@Req() req: Request, @Param('id',ParseUUIDPipe) id: string, @Body() body: AddressInput) {
    checkCsrf(req);
    return this.membership.saveAddress(readSession(req),body,id);
  }

  @Delete('me/addresses/:id')
  @ApiCookieAuth()
  @HttpCode(204)
  deleteAddress(@Req() req: Request, @Param('id',ParseUUIDPipe) id: string) {
    checkCsrf(req);
    return this.membership.deleteAddress(readSession(req),id);
  }

  @Get('search')
  @ApiCookieAuth()
  search(@Req() req: Request, @Query() filter: MemberSearch) {
    return this.membership.search(readSession(req),filter.q);
  }

  @Patch(':id/status')
  @ApiCookieAuth()
  @HttpCode(204)
  changeStatus(@Req() req: Request, @Param('id',ParseUUIDPipe) id: string, @Body() body: StatusInput) {
    checkCsrf(req);
    return this.membership.changeStatus(readSession(req),id,body,'member');
  }
}

@ApiTags('Staff')
@ApiCookieAuth()
@Controller('staff')
export class StaffController {
  constructor(private readonly membership: MembershipService) {}

  @Get()
  list(@Req() req: Request) { return this.membership.staff(readSession(req)); }

  @Post()
  create(@Req() req: Request, @Body() body: StaffCreate) {
    checkCsrf(req);
    return this.membership.createStaff(readSession(req),body);
  }

  @Patch(':id')
  @HttpCode(204)
  update(@Req() req: Request,@Param('id',ParseUUIDPipe) id: string,@Body() body: StaffInput) {
    checkCsrf(req);
    return this.membership.updateStaff(readSession(req),id,body);
  }

  @Patch(':id/status')
  @HttpCode(204)
  status(@Req() req: Request,@Param('id',ParseUUIDPipe) id: string,@Body() body: StatusInput) {
    checkCsrf(req);
    return this.membership.changeStatus(readSession(req),id,body,'staff');
  }
}
