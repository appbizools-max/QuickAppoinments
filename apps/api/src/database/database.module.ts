/**
 * Global database module exporting PrismaService.
 * TODO: Import into AppModule and feature modules as needed.
 */
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class DatabaseModule {}

