import { Router } from 'express';
import { signToken, requireAuth, type AuthRequest } from '../middleware/auth.js';
import { getDb, schema } from '../db/index.js';
import { eq } from 'drizzle-orm';

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID || '';
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET || '';

export function createAuthRoutes(): Router {
  const router = Router();

  /**
   * GET /auth/github — Redirect to GitHub OAuth authorization page
   */
  router.get('/github', (_req, res) => {
    if (!GITHUB_CLIENT_ID) {
      return res.status(500).json({ error: 'GitHub OAuth not configured' });
    }
    const params = new URLSearchParams({
      client_id: GITHUB_CLIENT_ID,
      scope: 'read:user user:email repo',
      redirect_uri: `${process.env.APP_URL || 'http://localhost:5173'}/auth/callback`,
    });
    res.redirect(`https://github.com/login/oauth/authorize?${params}`);
  });

  /**
   * POST /auth/github/callback — Exchange code for token, create/login user
   */
  router.post('/github/callback', async (req, res) => {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ error: 'Missing code parameter' });
    }

    try {
      // Exchange code for access token
      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          client_id: GITHUB_CLIENT_ID,
          client_secret: GITHUB_CLIENT_SECRET,
          code,
        }),
      });
      const tokenData = await tokenRes.json() as { access_token?: string; error?: string };

      if (!tokenData.access_token) {
        return res.status(400).json({ error: 'Failed to exchange code', details: tokenData.error });
      }

      // Get GitHub user info
      const userRes = await fetch('https://api.github.com/user', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const githubUser = await userRes.json() as {
        id: number;
        login: string;
        name: string | null;
        email: string | null;
        avatar_url: string;
      };

      // Upsert user in database
      const db = getDb();
      let [user] = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.githubId, githubUser.id))
        .limit(1);

      if (!user) {
        // Create user + personal org
        [user] = await db
          .insert(schema.users)
          .values({
            githubId: githubUser.id,
            name: githubUser.name || githubUser.login,
            email: githubUser.email,
            avatarUrl: githubUser.avatar_url,
          })
          .returning();

        // Create personal organization
        const [org] = await db
          .insert(schema.organizations)
          .values({
            name: `${githubUser.login}'s workspace`,
            slug: githubUser.login.toLowerCase(),
          })
          .returning();

        // Add user as owner
        await db.insert(schema.orgMembers).values({
          orgId: org.id,
          userId: user.id,
          role: 'owner',
        });
      } else {
        // Update existing user info
        await db
          .update(schema.users)
          .set({
            name: githubUser.name || githubUser.login,
            email: githubUser.email,
            avatarUrl: githubUser.avatar_url,
          })
          .where(eq(schema.users.id, user.id));
      }

      // Sign JWT
      const jwt = signToken({
        id: user.id,
        githubId: githubUser.id,
        name: githubUser.name || githubUser.login,
        email: githubUser.email ?? undefined,
        avatarUrl: githubUser.avatar_url,
      });

      res.json({
        token: jwt,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatarUrl: user.avatarUrl,
        },
        githubToken: tokenData.access_token,
      });
    } catch (err) {
      console.error('OAuth callback error:', err);
      res.status(500).json({ error: 'Authentication failed' });
    }
  });

  /**
   * GET /api/me — Current user info + organizations
   */
  router.get('/me', requireAuth, async (req: AuthRequest, res) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    try {
      const db = getDb();

      // Get user's organizations
      const memberships = await db
        .select({
          orgId: schema.orgMembers.orgId,
          role: schema.orgMembers.role,
          orgName: schema.organizations.name,
          orgSlug: schema.organizations.slug,
          plan: schema.organizations.plan,
        })
        .from(schema.orgMembers)
        .innerJoin(schema.organizations, eq(schema.orgMembers.orgId, schema.organizations.id))
        .where(eq(schema.orgMembers.userId, req.user.id));

      res.json({
        user: req.user,
        organizations: memberships.map((m) => ({
          id: m.orgId,
          name: m.orgName,
          slug: m.orgSlug,
          plan: m.plan,
          role: m.role,
        })),
      });
    } catch (err) {
      console.error('Get me error:', err);
      res.status(500).json({ error: 'Failed to fetch user info' });
    }
  });

  return router;
}
