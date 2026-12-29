import { gql } from '@apollo/client';

// Auth Mutations
export const LOGIN_MUTATION = gql`
  mutation Login($email: String!, $password: String!) {
    login(input: { email: $email, password: $password }) {
      accessToken
      userId
      email
    }
  }
`;

export const REGISTER_MUTATION = gql`
  mutation Register($email: String!, $password: String!) {
    register(input: { email: $email, password: $password }) {
      accessToken
      userId
      email
    }
  }
`;

// Upload Queries and Mutations
export const GET_UPLOADS = gql`
  query GetUploads {
    getUploads {
      _id
      beforeImageUrl
      afterImageUrl
      cloudinaryBeforeId
      cloudinaryAfterId
      createdAt
    }
  }
`;

export const UPLOAD_BEFORE_AFTER = gql`
  mutation UploadBeforeAfter($before: String!, $after: String!) {
    uploadBeforeAfter(input: { before: $before, after: $after }) {
      _id
      beforeImageUrl
      afterImageUrl
      cloudinaryBeforeId
      cloudinaryAfterId
      createdAt
    }
  }
`;

// Video Queries and Mutations
export const GET_VIDEOS = gql`
  query GetVideos {
    getVideos {
      _id
      uploadId {
        beforeImageUrl
        afterImageUrl
      }
      status
      videoUrl
      cloudinaryId
      style
      aspectRatio
      thumbnailUrl
      errorMessage
      createdAt
    }
  }
`;

export const GET_VIDEO = gql`
  query GetVideo($id: String!) {
    getVideo(id: $id) {
      _id
      uploadId {
        beforeImageUrl
        afterImageUrl
      }
      status
      videoUrl
      cloudinaryId
      style
      aspectRatio
      thumbnailUrl
      errorMessage
      createdAt
    }
  }
`;

export const GENERATE_VIDEO = gql`
  mutation GenerateVideo($uploadId: String!, $style: String!, $aspectRatio: String!) {
    generateVideo(uploadId: $uploadId, style: $style, aspectRatio: $aspectRatio) {
      _id
      status
      style
      aspectRatio
      createdAt
    }
  }
`;

// Account Queries and Mutations
export const GET_ACCOUNTS = gql`
  query GetAccounts {
    getAccounts {
      _id
      platform
      status
      accountDisplayName
      createdAt
    }
  }
`;

export const CONNECT_ACCOUNT = gql`
  mutation ConnectAccount($platform: String!, $accessToken: String!) {
    connectAccount(input: { platform: $platform, accessToken: $accessToken }) {
      _id
      platform
      status
      accountDisplayName
    }
  }
`;

export const DISCONNECT_ACCOUNT = gql`
  mutation DisconnectAccount($platform: String!) {
    disconnectAccount(platform: $platform) {
      _id
      platform
      status
    }
  }
`;

// Social Mutations
export const POST_TO_TIKTOK = gql`
  mutation PostToTikTok($videoId: String!) {
    postToTikTok(videoId: $videoId) {
      success
      postId
      postUrl
      error
    }
  }
`;

export const POST_TO_INSTAGRAM = gql`
  mutation PostToInstagram($videoId: String!) {
    postToInstagram(videoId: $videoId) {
      success
      postId
      postUrl
      error
    }
  }
`;

export const POST_TO_YOUTUBE = gql`
  mutation PostToYouTube($videoId: String!) {
    postToYouTube(videoId: $videoId) {
      success
      postId
      postUrl
      error
    }
  }
`;