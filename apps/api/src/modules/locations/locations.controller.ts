/**
 * Locations controller: public pincode lookup + Admin location tree management.
 */
import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RoleName } from '@booking-platform/types';
import { Public, Roles } from '@/common/decorators';
import { LocationsService, type AddLocationInput } from './locations.service';

@ApiTags('Locations')
@Controller('locations')
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Public()
  @Get('active')
  @ApiOperation({ summary: 'List active serviceable pincodes' })
  @ApiResponse({ status: 200 })
  listActive() {
    return this.locationsService.listActiveLocations();
  }

  @Public()
  @Get('pincode/:code')
  @ApiOperation({ summary: 'Resolve 6-digit Indian pincode to city, state, and serviceability' })
  @ApiResponse({ status: 200 })
  lookupPincode(@Param('code') code: string) {
    return this.locationsService.lookupPincode(code);
  }

  @ApiBearerAuth()
  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Get()
  @ApiOperation({ summary: 'List State -> City -> District -> Pincode tree (Admin only)' })
  @ApiResponse({ status: 200 })
  listTree() {
    return this.locationsService.listLocationTree();
  }

  @ApiBearerAuth()
  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Post('pincodes')
  @ApiOperation({ summary: 'Add or activate State, City, District, and Pincodes (Admin only)' })
  @ApiResponse({ status: 201 })
  addLocation(@Body() body: AddLocationInput) {
    return this.locationsService.addLocation(body);
  }

  @ApiBearerAuth()
  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Patch(':level/:id')
  @ApiOperation({ summary: 'Toggle active status for a state, city, district, or pincode (Admin only)' })
  @ApiResponse({ status: 200 })
  toggleNode(
    @Param('level') level: 'state' | 'city' | 'district' | 'pincode',
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: { isActive: boolean },
  ) {
    return this.locationsService.toggleLocationNode(level, id, Boolean(body?.isActive));
  }
}
