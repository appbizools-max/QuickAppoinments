/**
 * Health check controller exposing GET /api/v1/health.
 * TODO: Add database and Redis readiness probes in Phase 2.
 */
import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { HealthStatus } from '@booking-platform/types';
import { Public } from './common/decorators';

@ApiTags('Health')
@Public()
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Check API service health' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  check(): HealthStatus {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}

