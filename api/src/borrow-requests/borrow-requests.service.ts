import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  private readonly defaultFineRatePerDay = 1;

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBorrowRequestDto, authenticatedUserId?: string) {
    const userId = authenticatedUserId || dto.userId;
    if (!userId) {
      throw new BadRequestException('A valid userId is required to create a borrow request.');
    }

    const ids =
      dto.bookIds && dto.bookIds.length > 0
        ? dto.bookIds
        : dto.bookId
          ? [dto.bookId]
          : [];

    if (ids.length === 0) {
      throw new BadRequestException('At least one book ID is required.');
    }

    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    const created = await Promise.all(
      ids.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
            status: 'PENDING',
            dueDate,
          },
          include: {
            book: true,
            user: {
              select: { id: true, name: true, email: true, role: true },
            },
          },
        }),
      ),
    );

    return created.length === 1 ? created[0] : created;
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        book: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(
    id: string,
    status: string,
    returnDateInput?: string,
    ratePerDay = this.defaultFineRatePerDay,
  ) {
    const normalizedStatus = String(status || '').toUpperCase() as
      | 'PENDING'
      | 'APPROVED'
      | 'REJECTED'
      | 'RETURNED'
      | 'OVERDUE';

    const validStatuses = ['PENDING', 'APPROVED', 'REJECTED', 'RETURNED', 'OVERDUE'];
    if (!validStatuses.includes(normalizedStatus)) {
      throw new BadRequestException(`Invalid status: ${status}`);
    }

    const existing = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Borrow request ${id} not found.`);
    }

    const returnDate = returnDateInput ? new Date(returnDateInput) : new Date();
    const isReturned = normalizedStatus === 'RETURNED';
    const fineAmount = isReturned
      ? calculateFine(existing.dueDate, returnDate, ratePerDay)
      : existing.fineAmount;

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: normalizedStatus,
        returnedAt: isReturned ? returnDate : existing.returnedAt,
        fineAmount,
      },
      include: {
        book: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }
}