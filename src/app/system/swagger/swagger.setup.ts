import { INestApplication } from '@nestjs/common';
import { SwaggerModule } from '@nestjs/swagger';
import { swaggerConfig } from './swagger.config';
import { apiRoutes } from '../../common/api/api.routes';
import { PathBuilderService } from 'src/app/common/api/path-builder/path-builder.service';

export function setupSwagger(app: INestApplication) {
  const pathBuilder = app.get(PathBuilderService);

  const docsPath = pathBuilder.getApiPath(apiRoutes.DOCS.BASE);

  const document = SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup(docsPath, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  return docsPath; // optional: return it for use elsewhere
}
