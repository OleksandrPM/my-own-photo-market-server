import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  NotFoundException,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from 'src/app/common/decorators/roles.decorator';
import { ErrorResponseDto } from 'src/app/common/dto/error-response.dto';
import { apiRoutes } from 'src/app/common/api/api.routes';
import { TagService } from './tag.service';
import { UpdateTagDto } from './dto/update-tag.dto';
import { CreateTagDto } from './dto/create-tag.dto';
import { UserRole } from '../profile/profile.types';
import { TagResponseDto } from './dto/tag-response.dto';

@ApiTags(apiRoutes.TAGS.BASE)
@Controller()
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Get()
  @ApiOperation({ summary: 'Get all tags' })
  @ApiOkResponse({
    type: TagResponseDto,
    isArray: true,
  })
  async getAllTags(): Promise<TagResponseDto[]> {
    const tags = await this.tagService.getAll();

    return TagResponseDto.fromEntities(tags);
  }

  @Get(apiRoutes.TAGS.ID)
  @ApiOperation({ summary: 'Get tag by id' })
  @ApiParam({
    name: 'id',
    example: 1,
  })
  @ApiOkResponse({
    type: TagResponseDto,
  })
  @ApiBadRequestResponse({
    type: ErrorResponseDto,
  })
  @ApiNotFoundResponse({
    type: ErrorResponseDto,
  })
  async getTagById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<TagResponseDto> {
    const tag = await this.tagService.getById(id);

    return TagResponseDto.fromEntity(tag);
  }

  @Get(apiRoutes.TAGS.NAME)
  @ApiOperation({ summary: 'Get tag by name' })
  @ApiParam({
    name: 'name',
    example: 'tagName',
  })
  @ApiOkResponse({
    type: TagResponseDto,
  })
  @ApiNotFoundResponse({
    type: ErrorResponseDto,
  })
  async getTagByName(@Param('name') name: string): Promise<TagResponseDto> {
    const tag = await this.tagService.getByName(name);

    return TagResponseDto.fromEntity(tag);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create new tags' })
  @ApiBody({
    type: CreateTagDto,
    isArray: true,
  })
  @ApiCreatedResponse({
    type: TagResponseDto,
    isArray: true,
  })
  @ApiBadRequestResponse({
    type: ErrorResponseDto,
  })
  async createTags(@Body() newTags: CreateTagDto[]): Promise<TagResponseDto[]> {
    const tags = await this.tagService.createMany(newTags);

    return TagResponseDto.fromEntities(tags);
  }

  @Patch(apiRoutes.TAGS.ID)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update tag by id' })
  @ApiParam({
    name: 'id',
    example: 1,
  })
  @ApiOkResponse({
    type: TagResponseDto,
  })
  @ApiNotFoundResponse({
    type: ErrorResponseDto,
  })
  async updateTagById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTagDto,
  ): Promise<TagResponseDto> {
    const tag = await this.tagService.updateById(id, dto.name);

    return TagResponseDto.fromEntity(tag);
  }

  @Patch(apiRoutes.TAGS.NAME)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update tag by name' })
  @ApiParam({
    name: 'name',
    example: 'old-name',
  })
  @ApiOkResponse({
    type: TagResponseDto,
  })
  @ApiNotFoundResponse({
    type: ErrorResponseDto,
  })
  async updateTagByName(
    @Param('name') name: string,
    @Body() dto: UpdateTagDto,
  ): Promise<TagResponseDto> {
    const tag = await this.tagService.updateByName(name, dto.name);

    return TagResponseDto.fromEntity(tag);
  }

  @Delete(apiRoutes.TAGS.ID)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete tag by id' })
  @ApiParam({
    name: 'id',
    example: 1,
  })
  @ApiOkResponse({
    type: TagResponseDto,
  })
  @ApiNotFoundResponse({
    type: ErrorResponseDto,
  })
  async removeTagById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<TagResponseDto> {
    const tag = await this.tagService.removeById(id);

    if (!tag) {
      throw new NotFoundException(`Tag with id ${id} not found`);
    }

    return TagResponseDto.fromEntity(tag);
  }

  @Delete(apiRoutes.TAGS.NAME)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete tag by name' })
  @ApiParam({
    name: 'name',
    example: 'obsolete-tag',
  })
  @ApiOkResponse({
    type: TagResponseDto,
  })
  @ApiNotFoundResponse({
    type: ErrorResponseDto,
  })
  async removeTagByName(@Param('name') name: string): Promise<TagResponseDto> {
    const tag = await this.tagService.removeByName(name);

    return TagResponseDto.fromEntity(tag);
  }
}
