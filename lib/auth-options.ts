import GoogleProvider from 'next-auth/providers/google';
import { NextAuthOptions } from 'next-auth';
import { getUserByGoogleId, createUser, updateUser } from '@/lib/db/users';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  debug: process.env.NODE_ENV === 'development',
  callbacks: {
    async signIn({ user, account }) {
      console.log('SignIn callback called', { user: user.email, provider: account?.provider });

      if (account?.provider === 'google') {
        try {
          // user.id is the Google account ID (string from OAuth provider)
          const googleId = String(user.id);

          // Check if user already exists
          const existingUser = getUserByGoogleId(googleId);

          if (!existingUser) {
            // Create new user
            console.log('Creating new user:', user.email);
            createUser({
              googleId,
              email: user.email!,
              name: user.name!,
              avatarUrl: user.image,
            });
          } else {
            // Update existing user info
            console.log('Updating existing user:', user.email);
            updateUser(googleId, {
              email: user.email!,
              name: user.name!,
              avatarUrl: user.image,
            });
          }
          return true;
        } catch (error) {
          console.error('Error saving user to database:', error);
          return false;
        }
      }
      return true;
    },
    async redirect({ url, baseUrl }) {
      console.log('Redirect callback called', { url, baseUrl });

      // If URL is relative, add baseUrl
      if (url.startsWith('/')) {
        return `${baseUrl}${url}`;
      }

      // If URL is from same domain, allow redirect
      if (new URL(url).origin === baseUrl) {
        return url;
      }

      // Default redirect to dashboard
      return `${baseUrl}/dashboard`;
    },
    async session({ session, token }) {
      if (session.user?.email && token.sub) {
        const dbUser = getUserByGoogleId(token.sub);
        if (dbUser) {
          session.user.id = dbUser.id;
        }
      }
      return session;
    },
    async jwt({ token, user, account }) {
      if (account && user) {
        token.accessToken = account.access_token;
      }
      return token;
    },
  },
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
  },
};
