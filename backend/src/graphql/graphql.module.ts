import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { ProjectResolver } from './resolvers/project.resolver';
import { VideoJobResolver } from './resolvers/video-job.resolver';
import { UserResolver } from './resolvers/user.resolver';
import { VideoModule } from '../video/video.module';
import { SocialModule } from '../social/social.module';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: true,
    }),
    VideoModule,
    SocialModule,
  ],
  providers: [ProjectResolver, VideoJobResolver, UserResolver],
})
export class GraphQLApiModule {}
