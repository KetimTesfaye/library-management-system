import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBookDto) {
    const genre = await this.prisma.genre.findUnique({
      where: { id: dto.genreId },
    });
    if (!genre) {
      throw new BadRequestException(`Genre ${dto.genreId} does not exist`);
    }

    const existingIsbn = await this.prisma.book.findUnique({
      where: { isbn: dto.isbn.trim() },
    });
    if (existingIsbn) {
      throw new ConflictException('Book with this ISBN already exists');
    }

    return this.prisma.book.create({
      data: {
        title: dto.title.trim(),
        author: dto.author.trim(),
        isbn: dto.isbn.trim(),
        publishedYear: dto.publishedYear,
        totalCopies: dto.totalCopies ?? 1,
        genreId: dto.genreId,
      },
      include: { genre: true },
    });
  }

  findAll() {
    return this.prisma.book.findMany({
      orderBy: { createdAt: 'desc' },
      include: { genre: true },
    });
  }

  async findOne(id: string) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true, reviews: true },
    });

    if (!book) {
      throw new NotFoundException(`Book ${id} not found`);
    }

    return book;
  }

  async update(id: string, dto: UpdateBookDto) {
    await this.findOne(id);

    if (dto.genreId) {
      const genre = await this.prisma.genre.findUnique({
        where: { id: dto.genreId },
      });
      if (!genre) {
        throw new BadRequestException(`Genre ${dto.genreId} does not exist`);
      }
    }

    return this.prisma.book.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.author !== undefined ? { author: dto.author.trim() } : {}),
        ...(dto.isbn !== undefined ? { isbn: dto.isbn.trim() } : {}),
        ...(dto.publishedYear !== undefined
          ? { publishedYear: dto.publishedYear }
          : {}),
        ...(dto.totalCopies !== undefined ? { totalCopies: dto.totalCopies } : {}),
        ...(dto.genreId !== undefined ? { genreId: dto.genreId } : {}),
      },
      include: { genre: true },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.book.delete({ where: { id } });
  }
}