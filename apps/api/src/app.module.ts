import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CouplesModule } from './couples/couples.module';
import { CategoriesModule } from './categories/categories.module';
import { DecksModule } from './decks/decks.module';
import { ResponsesModule } from './responses/responses.module';
import { DateIdeasModule } from './date-ideas/date-ideas.module';
import { JourneysModule } from './journeys/journeys.module';
import { validateEnv } from './config/env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    CouplesModule,
    CategoriesModule,
    DecksModule,
    ResponsesModule,
    DateIdeasModule,
    JourneysModule,
  ],
})
export class AppModule {}
