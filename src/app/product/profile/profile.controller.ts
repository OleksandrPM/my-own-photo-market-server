import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { UserRole } from './profile.types';
import { Roles } from 'src/app/common/decorators/roles.decorator';
import { apiRoutes } from 'src/app/common/api/api.routes';
import { SelfOrAdminGuard } from 'src/app/system/auth/guards/self-or-admin.guard';
import { JwtAuthGuard } from 'src/app/system/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags(apiRoutes.PROFILES.BASE)
@Controller()
export class ProfileController {
  // TODO: Think about what controllers do I need
  @Get()
  @Roles(UserRole.ADMIN)
  getAllProfiles() {
    // Logic to get all profiles
    console.log('Fetching all profiles');
  }

  @Get(apiRoutes.PROFILES.ID)
  @UseGuards(JwtAuthGuard, SelfOrAdminGuard)
  getProfileById(@Param('id') id: string) {
    // Logic to get a profile by ID

    console.log(`Fetching profile with ID: ${id}`);
  }
}
