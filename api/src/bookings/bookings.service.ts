import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBookingDto, authenticatedUserId?: string) {
    const spaceKey = dto.spaceId || dto.space;
    if (!spaceKey) {
      throw new BadRequestException('spaceId is required.');
    }

    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException('endTime must be after startTime.');
    }

    const bookingDate = new Date(dto.date);
    const dayStart = new Date(bookingDate);
    dayStart.setUTCHours(0, 0, 0, 0);
    const dayEnd = new Date(bookingDate);
    dayEnd.setUTCHours(23, 59, 59, 999);

    let spaceRecord = await this.prisma.space.findUnique({ where: { id: spaceKey } });
    if (!spaceRecord) {
      spaceRecord = await this.prisma.space.findUnique({ where: { name: spaceKey } });
    }
    if (!spaceRecord) {
      spaceRecord = await this.prisma.space.create({
        data: {
          name: spaceKey,
          capacity: 4,
        },
      });
    }

    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: spaceRecord.id,
        date: {
          gte: dayStart,
          lte: dayEnd,
        },
        status: {
          not: 'CANCELLED',
        },
        AND: [
          { startTime: { lt: dto.endTime } },
          { endTime: { gt: dto.startTime } },
        ],
      },
    });

    if (conflict) {
      throw new ConflictException('The selected space is already booked for this time slot.');
    }

    return this.prisma.booking.create({
      data: {
        spaceId: spaceRecord.id,
        userId: authenticatedUserId || dto.userId || null,
        date: bookingDate,
        startTime: dto.startTime,
        endTime: dto.endTime,
        status: 'CONFIRMED',
      },
      include: {
        space: true,
      },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}