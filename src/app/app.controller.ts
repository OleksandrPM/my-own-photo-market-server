import { Controller, Get, Render } from '@nestjs/common';
import { PathBuilderService } from './common/api/path-builder/path-builder.service';
import { apiRoutes } from './common/api/api.routes';
import { ApiOperation } from '@nestjs/swagger';

@Controller()
export class AppController {
  constructor(private readonly pathBuilder: PathBuilderService) {}

  @Get()
  @ApiOperation({ summary: 'Render the root page' })
  @Render('index')
  root() {
    return {
      apiRootPath: this.pathBuilder.getApiRootPath(),
      swaggerPath: this.pathBuilder.getApiPath(apiRoutes.DOCS.BASE),
    };
  }
}
