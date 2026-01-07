export class CreateBookDto {
  title: string;
  pageCount: number;
  authorId: number;       
  categoryIds: number[];  
}