import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

interface FindBooksOptions {
  genreId?: string;
  search?: string;
  page?: string;
  limit?: string;
}

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(options: FindBooksOptions) {
    const page = this.parsePositiveInteger(options.page ?? '1', 'page');
    const limit = this.parsePositiveInteger(options.limit ?? '10', 'limit');

    if (limit > 100) {
      throw new BadRequestException('limit must not exceed 100');
    }

    const genreId =
      options.genreId === undefined
        ? undefined
        : this.parsePositiveInteger(options.genreId, 'genreId');
    const search = options.search?.trim();
    const where: Prisma.BookWhereInput = {};

    if (genreId !== undefined) {
      where.genreId = genreId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
        { isbn: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        include: { genre: true },
        orderBy: { id: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });

    if (!book) {
      throw new NotFoundException(`Book ${id} not found`);
    }

    return book;
  }

  async create(dto: CreateBookDto) {
    const genre = await this.prisma.genre.findUnique({
      where: { id: dto.genreId },
    });

    if (!genre) {
      throw new NotFoundException(`Genre ${dto.genreId} not found`);
    }

    const existingIsbn = await this.prisma.book.findUnique({
      where: { isbn: dto.isbn },
    });

    if (existingIsbn) {
      throw new ConflictException('A book with this ISBN already exists');
    }

    return this.prisma.book.create({
      data: {
        title: dto.title,
        author: dto.author,
        isbn: dto.isbn,
        totalCopies: dto.totalCopies,
        genre: { connect: { id: genre.id } },
      },
      include: { genre: true },
    });
  }

  async update(id: number, dto: UpdateBookDto) {
    await this.findOne(id);

    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('At least one book field must be provided');
    }

    if (dto.genreId !== undefined) {
      const genre = await this.prisma.genre.findUnique({
        where: { id: dto.genreId },
      });

      if (!genre) {
        throw new NotFoundException(`Genre ${dto.genreId} not found`);
      }
    }

    if (dto.isbn !== undefined) {
      const existingIsbn = await this.prisma.book.findUnique({
        where: { isbn: dto.isbn },
      });

      if (existingIsbn && existingIsbn.id !== id) {
        throw new ConflictException('A book with this ISBN already exists');
      }
    }

    const { genreId, ...bookFields } = dto;

    return this.prisma.book.update({
      where: { id },
      data: {
        ...bookFields,
        ...(genreId !== undefined
          ? { genre: { connect: { id: genreId } } }
          : {}),
      },
      include: { genre: true },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.book.delete({ where: { id } });
  }

  private parsePositiveInteger(value: string, field: string): number {
    const parsed = Number(value);

    if (!Number.isSafeInteger(parsed) || parsed < 1) {
      throw new BadRequestException(`${field} must be a positive integer`);
    }

    return parsed;
  }
}
