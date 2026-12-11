import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';

@Controller('borrow-requests')
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  create(@Body() dto: CreateBorrowRequestDto, @Req() req: any) {
    const userId = req?.user?.id ?? req?.user?.sub ?? req?.headers?.['x-user-id'];
    return this.borrowRequestsService.create(dto, userId);
  }

  @Get()
  findAll(@Req() req: any) {
    const role = String(req?.user?.role || req?.headers?.['x-user-role'] || '').toUpperCase();
    if (role && role !== 'LIBRARIAN' && role !== 'ADMIN') {
      throw new ForbiddenException('Librarian or admin access required.');
    }
    return this.borrowRequestsService.findAll();
  }

  @Patch(':id')
  updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string; returnDate?: string; ratePerDay?: number },
    @Req() req: any,
  ) {
    const role = String(req?.user?.role || req?.headers?.['x-user-role'] || '').toUpperCase();
    if (role && role !== 'LIBRARIAN' && role !== 'ADMIN') {
      throw new ForbiddenException('Only librarians can update borrow request status.');
    }
    return this.borrowRequestsService.updateStatus(
      id,
      body.status,
      body.returnDate,
      body.ratePerDay,
    );
  }
}