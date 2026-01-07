import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { Book } from './entities/book.entity';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private booksRepository: Repository<Book>,
  ) {}

  create(createBookDto: CreateBookDto) {
    const book = this.booksRepository.create({
      title: createBookDto.title,
      pageCount: createBookDto.pageCount,
      author: { id: createBookDto.authorId },
      categories: createBookDto.categoryIds.map((id) => ({ id })),
    });
    return this.booksRepository.save(book);
  }

  findAll() {
    return this.booksRepository.find({
      relations: ['author', 'categories'],
    });
  }

  async findOne(id: number) {
    const book = await this.booksRepository.findOne({
      where: { id },
      relations: ['author', 'categories'],
    });
    if (!book) {
      throw new NotFoundException(`Kitap ID ${id} bulunamadı`);
    }
    return book;
  }

  async update(id: number, updateBookDto: UpdateBookDto) {
    const book = await this.booksRepository.findOne({
      where: { id },
      relations: ['author', 'categories'],
    });

    if (!book) {
      throw new NotFoundException(`Kitap ID ${id} bulunamadı`);
    }

    if (updateBookDto.title) book.title = updateBookDto.title;
    if (updateBookDto.pageCount) book.pageCount = updateBookDto.pageCount;

    if (updateBookDto.authorId) {
      book.author = { id: updateBookDto.authorId } as any;
    }

    if (updateBookDto.categoryIds) {
      book.categories = updateBookDto.categoryIds.map((catId) => ({
        id: catId,
      })) as any;
    }

    return this.booksRepository.save(book);
  }

  async remove(id: number) {
    const result = await this.booksRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Silinecek kitap (ID: ${id}) bulunamadı.`);
    }
    return { message: 'Kitap başarıyla silindi' };
  }
}