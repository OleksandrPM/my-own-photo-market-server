import { Controller, Get } from '@nestjs/common';
import { UserRole } from './profile.types';
import { Roles } from 'src/app/common/decorators/roles.decorator';
import { apiRoutes } from 'src/app/common/api/api.routes';

@Controller(apiRoutes.PROFILES.BASE)
export class ProfileController {
  // TODO: Think about what controllers do I need
  @Get()
  @Roles(UserRole.ADMIN)
  getAllProfiles() {
    // Logic to get all profiles
  }
}
