import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { apiRoutes } from 'src/app/common/api/api.routes';

@ApiTags(apiRoutes.IMAGES.BASE)
@Controller()
export class ImageController {}
