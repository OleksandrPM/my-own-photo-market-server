import { Module } from '@nestjs/common';
import { CookieService } from './cookie.service';
import { PathBuilderModule } from 'src/app/common/api/path-builder/path-builder.module';
import { CookieConfigService } from './cookie-config.service';
import { CookieInterceptor } from './cookie.interceptor';

@Module({
  imports: [PathBuilderModule],
  providers: [CookieConfigService, CookieService, CookieInterceptor],
  exports: [CookieService, CookieInterceptor],
})
export class CookieModule {}
