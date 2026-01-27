import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Note } from './notes.entity';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note)
    private readonly noteRepo: Repository<Note>,
  ) {}

  // Trae todas (ordenadas por id DESC)
  findAll(): Promise<Note[]> {
    return this.noteRepo.find({ order: { id: 'DESC' } });
  }

  // Trae 1 por id
  async findOne(id: number): Promise<Note> {
    const note = await this.noteRepo.findOneBy({ id });
    if (!note) {
      throw new NotFoundException(`Note with id ${id} not found`);
    }
    return note;
  }

  // Crea una nota
  async create(title: string, content: string): Promise<Note> {
    const note = this.noteRepo.create({ title, content });
    return this.noteRepo.save(note);
  }

  // Elimina una nota por id
  async remove(id: number): Promise<{ deleted: true; id: number }> {
    const result = await this.noteRepo.delete(id);

    if (!result.affected) {
      throw new NotFoundException(`Note with id ${id} not found`);
    }

    return { deleted: true, id };
  }
}
