import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { NotesService } from './notes.service';
import { CreateNoteDto, UpdateNoteDto } from './note.dto';

@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  // GET /notes?archived=true|false
  @Get()
  findAll(@Query('archived') archived?: string) {
    let archivedBool: boolean | undefined = undefined;

    if (archived === 'true') archivedBool = true;
    if (archived === 'false') archivedBool = false;

    return this.notesService.findAll(archivedBool);
  }

  // GET /notes/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.notesService.findOne(Number(id));
  }

  // POST /notes
  @Post()
  create(@Body() dto: CreateNoteDto) {
    // dto.content puede ser undefined, por eso aseguramos string
    return this.notesService.create(dto.title, dto.content ?? '');
  }

  // PATCH /notes/:id (edit)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateNoteDto) {
    return this.notesService.update(Number(id), dto);
  }

  // PATCH /notes/:id/archive
  @Patch(':id/archive')
  archive(@Param('id') id: string) {
    return this.notesService.archive(Number(id));
  }

  // PATCH /notes/:id/unarchive
  @Patch(':id/unarchive')
  unarchive(@Param('id') id: string) {
    return this.notesService.unarchive(Number(id));
  }

  // DELETE /notes/:id
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.notesService.remove(Number(id));
  }
}
