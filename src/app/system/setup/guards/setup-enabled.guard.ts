import { CanActivate, Injectable } from '@nestjs/common';
import { ProfileService } from 'src/app/product/profile/profile.service';

@Injectable()
export class SetupEnabledGuard implements CanActivate {
  constructor(private readonly profileService: ProfileService) {}

  async canActivate(): Promise<boolean> {
    const adminExists = await this.profileService.existsAdmin();
    return !adminExists;
  }
}
