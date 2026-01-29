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

  // GET /notes?archived=true|false
  // Si no mandan archived, trae todas
  async findAll(archived?: boolean): Promise<Note[]> {
    if (typeof archived === 'boolean') {
      return this.noteRepo.find({
        where: { archived },
        order: { id: 'DESC' },
      });
    }

    return this.noteRepo.find({ order: { id: 'DESC' } });
  }

  async findOne(id: number): Promise<Note> {
    const note = await this.noteRepo.findOneBy({ id });
    if (!note) throw new NotFoundException(`Note with id ${id} not found`);
    return note;
  }

  async create(title: string, content: string): Promise<Note> {
    const note = this.noteRepo.create({ title, content, archived: false });
    return this.noteRepo.save(note);
  }

  // PATCH /notes/:id (edit title/content)
  async update(
    id: number,
    data: { title?: string; content?: string },
  ): Promise<Note> {
    const note = await this.findOne(id);

    if (typeof data.title === 'string') note.title = data.title;
    if (typeof data.content === 'string') note.content = data.content;

    return this.noteRepo.save(note);
  }

  // PATCH /notes/:id/archive
  async archive(id: number): Promise<Note> {
    const note = await this.findOne(id);
    note.archived = true;
    return this.noteRepo.save(note);
  }

  // PATCH /notes/:id/unarchive
  async unarchive(id: number): Promise<Note> {
    const note = await this.findOne(id);
    note.archived = false;
    return this.noteRepo.save(note);
  }

  async remove(id: number): Promise<{ deleted: true; id: number }> {
    const result = await this.noteRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Note with id ${id} not found`);
    }
    return { deleted: true, id };
  }
}
