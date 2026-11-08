import { ProfileResponseDto } from 'src/app/product/profile/dto/profile-response.dto';
import type { Warning } from 'src/app/common/warning';

export class AuthResponseDto {
  profile!: ProfileResponseDto;
  accessToken!: string;
  warnings?: Warning[];
}
