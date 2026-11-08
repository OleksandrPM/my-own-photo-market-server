import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { ImageStorageModule } from 'src/app/infrastructure/storage/image-storage/image-storage.module';
import { ProfilesDataModule } from 'src/app/infrastructure/data/database/profiles/profiles-data.module';
import { ProfilePresenter } from './profile.presenter';

@Module({
  imports: [ProfilesDataModule, ImageStorageModule],
  controllers: [ProfileController],
  providers: [ProfileService, ProfilePresenter],
  exports: [ProfileService, ProfilePresenter],
})
export class ProfileModule {}
