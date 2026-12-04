import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { SetupService } from './setup.service';
import { SetupEnabledGuard } from './guards/setup-enabled.guard';
import { SetupAdminDto } from './dto/setup-admin.dto';
import { apiRoutes } from 'src/app/common/api/api.routes';
import { SetupVerifyEmailDto } from './dto/setup-verify-email.dto';
import { CookieService } from '../cookie/cookie.service';
import type { Response } from 'express';
import { SetupIsEnabledResponseDto } from './dto/setup-is-enabled-response.dto';
import { CookieName } from '../cookie/cookie.types';
import { ApiBody, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SetupStatusResponseDto } from './dto/setup-status-response.dto';
import { SetupCreateAdminResponseDto } from './dto/setup-create-admin-response.dto';
import { Cookie } from 'src/app/common/decorators/cookie.decorator';
import type { DeviceId, SessionId } from 'src/types';

@ApiTags(apiRoutes.SETUP.BASE)
@Controller()
export class SetupController {
  constructor(
    private readonly setupService: SetupService,
    private readonly cookieService: CookieService,
  ) {}

  // Check if the setup process should be initiated
  @Get(apiRoutes.SETUP.ENABLED)
  @ApiOperation({ summary: 'Check if setup flow is enabled' })
  @ApiOkResponse({
    type: SetupIsEnabledResponseDto,
    description: 'Indicates if setup flow is enabled',
    example: { isSetupEnabled: true },
  })
  async isSetupEnabled(): Promise<SetupIsEnabledResponseDto> {
    const response = await this.setupService.isSetupEnabled();

    return response;
  }

  // Verify owner`s email and send setup token
  @UseGuards(SetupEnabledGuard)
  @Post(apiRoutes.SETUP.VERIFY_EMAIL)
  @ApiOperation({ summary: 'Start setup by verifying owner email' })
  @ApiBody({
    type: SetupVerifyEmailDto,
    description: 'Owner email address to verify and send setup token to',
    schema: {
      example: { email: 'owner@example.com' },
    },
  })
  @ApiOkResponse({
    description: 'Setup email sent successfully',
  })
  async verifyEmail(
    @Body() { email }: SetupVerifyEmailDto,
    @Cookie(CookieName.DEVICE_ID)
    deviceId: DeviceId,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { message, sessionId } = await this.setupService.verifyOwnerEmail(
      email,
      deviceId,
    );

    this.cookieService.setCookie(res, CookieName.SETUP_SESSION_ID, sessionId);

    return { message };
  }

  // Confirm email (clicked from email), verify token and allow to proceed with setup
  @UseGuards(SetupEnabledGuard)
  @Get(apiRoutes.SETUP.CONFIRM_EMAIL)
  async confirmEmail(@Query('token') token: string) {
    console.log('CONFIRM_EMAIL' + token);

    const response = await this.setupService.confirmOwnerEmail(token);

    return response;
  }

  // Frontend polls for confirmation status
  @UseGuards(SetupEnabledGuard)
  @Post(apiRoutes.SETUP.STATUS)
  async getSetupStatus(
    @Body() { email }: { email: string },
    @Cookie(CookieName.DEVICE_ID) deviceId: DeviceId,
    @Cookie(CookieName.SETUP_SESSION_ID) sessionId: SessionId,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SetupStatusResponseDto> {
    console.log('STATUS');

    console.log('Owner email from body ' + email);

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    const response = await this.setupService.getStatus(
      email,
      deviceId,
      sessionId,
    );

    return response;
  }

  // Create the initial admin user after email confirmation
  @UseGuards(SetupEnabledGuard)
  @Post(apiRoutes.SETUP.INITIAL_ADMIN)
  async createAdmin(
    @Body() dto: SetupAdminDto,
    @Cookie(CookieName.DEVICE_ID) deviceId: DeviceId,
    @Cookie(CookieName.SETUP_SESSION_ID) sessionId: SessionId,
  ): Promise<SetupCreateAdminResponseDto> {
    const response = await this.setupService.createInitialAdmin(
      dto,
      deviceId,
      sessionId,
    );

    return response;
  }
}
