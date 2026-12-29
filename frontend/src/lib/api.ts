export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
export const GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL ?? `${API_URL}/graphql`;

export interface Project {
  _id: string;
  userId: string;
  beforeImage?: string;
  afterImage?: string;
  businessName?: string;
  service?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  videoUrl?: string;
  caption?: string;
  durationSeconds?: number;
  createdAt: string;
}

export interface VideoJob {
  _id: string;
  projectId: string;
  type: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  url?: string;
  caption?: string;
  durationSeconds?: number;
  error?: string;
  createdAt: string;
}

export interface User {
  _id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface PublishResult {
  platform: 'tiktok' | 'instagram' | 'youtube';
  published: boolean;
  remoteId?: string;
  url?: string;
  message: string;
}

async function graphql<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const response = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`GraphQL request failed with status ${response.status}`);
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(payload.errors[0].message);
  }
  return payload.data as T;
}

export const api = {
  async listUsers(): Promise<User[]> {
    const data = await graphql<{ users: User[] }>(`query { users { _id email name createdAt } }`);
    return data.users;
  },

  async createUser(email: string, name: string): Promise<User> {
    const data = await graphql<{ createUser: User }>(
      `mutation ($email: String!, $name: String!) { createUser(email: $email, name: $name) { _id email name createdAt } }`,
      { email, name },
    );
    return data.createUser;
  },

  async listProjects(userId?: string): Promise<Project[]> {
    const data = await graphql<{ projects: Project[] }>(
      `query ($userId: ID) {
        projects(userId: $userId) {
          _id userId beforeImage afterImage businessName service
          status videoUrl caption durationSeconds createdAt
        }
      }`,
      { userId: userId ?? null },
    );
    return data.projects;
  },

  async getProject(id: string): Promise<Project> {
    const data = await graphql<{ project: Project }>(
      `query ($id: ID!) {
        project(id: $id) {
          _id userId beforeImage afterImage businessName service
          status videoUrl caption durationSeconds createdAt
        }
      }`,
      { id },
    );
    return data.project;
  },

  async createProject(input: {
    userId: string;
    beforeImage?: string;
    afterImage?: string;
    businessName?: string;
    service?: string;
  }): Promise<Project> {
    const data = await graphql<{ createProject: Project }>(
      `mutation ($input: CreateProjectInput!) {
        createProject(input: $input) {
          _id userId beforeImage afterImage businessName service
          status videoUrl caption durationSeconds createdAt
        }
      }`,
      { input },
    );
    return data.createProject;
  },

  async deleteProject(id: string): Promise<boolean> {
    const data = await graphql<{ deleteProject: boolean }>(
      `mutation ($id: ID!) { deleteProject(id: $id) }`,
      { id },
    );
    return data.deleteProject;
  },

  async generateVideo(projectId: string, voiceoverEnabled = true): Promise<VideoJob> {
    const data = await graphql<{ generateVideo: VideoJob }>(
      `mutation ($projectId: ID!, $voiceoverEnabled: Boolean) {
        generateVideo(projectId: $projectId, voiceoverEnabled: $voiceoverEnabled) {
          _id projectId type status url caption durationSeconds error createdAt
        }
      }`,
      { projectId, voiceoverEnabled },
    );
    return data.generateVideo;
  },

  async listVideoJobs(projectId: string): Promise<VideoJob[]> {
    const data = await graphql<{ videoJobs: VideoJob[] }>(
      `query ($projectId: ID) {
        videoJobs(projectId: $projectId) {
          _id projectId type status url caption durationSeconds error createdAt
        }
      }`,
      { projectId },
    );
    return data.videoJobs;
  },

  async publishVideo(
    videoJobId: string,
    platform: 'tiktok' | 'instagram' | 'youtube',
  ): Promise<PublishResult> {
    const data = await graphql<{ publishVideo: PublishResult }>(
      `mutation ($input: PublishVideoInput!) {
        publishVideo(input: $input) { platform published remoteId url message }
      }`,
      { input: { videoJobId, platform } },
    );
    return data.publishVideo;
  },

  /** Uploads a still to the backend and returns the hosted URL. */
  async uploadImage(file: File): Promise<string> {
    const form = new FormData();
    form.append('file', file);

    const response = await fetch(`${API_URL}/upload/image`, { method: 'POST', body: form });
    if (!response.ok) {
      throw new Error(`Upload failed with status ${response.status}`);
    }
    const payload = await response.json();
    if (!payload.url) {
      throw new Error(payload.error ?? 'Upload did not return a URL');
    }
    return payload.url;
  },
};
