import { Controller, Get, Post, Delete, Body, Param } from '@nestjs/common';
import { NotesService } from './notes.service';

@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  // GET /notes
  @Get()
  findAll() {
    return this.notesService.findAll();
  }

  // GET /notes/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.notesService.findOne(Number(id));
  }

  // POST /notes
  @Post()
  create(@Body() body: { title: string; content: string }) {
    return this.notesService.create(body.title, body.content);
  }

  // DELETE /notes/:id
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.notesService.remove(Number(id));
  }
}
