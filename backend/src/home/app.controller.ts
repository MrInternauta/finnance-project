import {
  BadRequestException,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseFilePipeBuilder,
  ParseIntPipe,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { ApiKeyGuard } from '@project/auth';
import { Request, Response } from 'express';

import { CurrentUser } from '../core/auth/decorators/current-user.decorator';
import { RoleD } from '../core/auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../core/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../core/auth/guards/roles.guard';
import { Role } from '../core/auth/models/roles.model';
import { PayloadToken } from '../core/auth/models/token.model';
import { CustomUploadFileTypeValidator } from '../core/pipes/validator.pipe';
import { AppService } from './app.service';
import { IMAGE_TYPES, ImageType } from './image-storage';

const MAX_PROFILE_PICTURE_SIZE_IN_BYTES = 2 * 1024 * 1024;
const VALID_UPLOADS_MIME_TYPES = ['image/jpeg', 'image/png'];
//Letters, digits, _ and - only: anything with /, \ or .. would leave the storage root
const IMAGE_NAME_REGEX = /^[A-Za-z0-9_-]+\.(png|jpe?g)$/i;

@Controller()
@ApiTags('app')
export class AppController {
  constructor(private appService: AppService) {}
  // @Is_PublicD()
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.OK) // 👈 Using decorator
  @Get('setDefaultValues')
  @ApiOperation({
    summary: 'Set values by default',
    description: 'set roles, users, categories and products',
    parameters: [
      {
        name: 'auth',
        description: 'Api key',
        in: 'header',
        required: true,
      },
    ],
  })
  async tasks() {
    return await this.appService.setDefaultValues();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleD(Role.ADMIN, Role.CUSTOMER)
  @ApiOperation({
    summary: 'Upload user avatar',
  })
  @HttpCode(HttpStatus.OK) // 👈 Using decorator
  @Post('image/:type/:id')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(
    @Param('type') type: 'user' | 'product',
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: PayloadToken,
    @Res() res: Response,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addValidator(
          new CustomUploadFileTypeValidator({
            fileType: VALID_UPLOADS_MIME_TYPES,
          })
        )
        .addMaxSizeValidator({ maxSize: MAX_PROFILE_PICTURE_SIZE_IN_BYTES })
        .build({ errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY })
    )
    file
  ) {
    if (type !== 'user') {
      throw new BadRequestException('Only user avatars are supported');
    }
    if (user.role !== Role.ADMIN && user.sub !== id) {
      throw new ForbiddenException('You can only upload your own avatar');
    }
    return this.appService.updateImgeUser(id, res, file);
  }

  @Get('image/:type/:img')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RoleD(Role.ADMIN, Role.CUSTOMER)
  @ApiOperation({
    summary: 'Get image product or user',
  })
  getImage(@Param('type') type: string, @Param('img') img: string, @Req() req: Request, @Res() res: Response) {
    if (!IMAGE_TYPES.includes(type as ImageType)) {
      throw new BadRequestException(`type must be one of: ${IMAGE_TYPES.join(', ')}`);
    }
    if (!IMAGE_NAME_REGEX.test(img)) {
      throw new BadRequestException('Invalid image name');
    }
    return this.appService.getImage(type, img, res);
  }
}
