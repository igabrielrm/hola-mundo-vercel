// Vercel Serverless Function - expone el ambiente de despliegue
// VERCEL_ENV: 'production' | 'preview' | 'development'
module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    env: process.env.VERCEL_ENV || process.env.VITE_APP_ENV || process.env.APP_ENV || 'local',
    vercelEnv: process.env.VERCEL_ENV || null,
    vercelUrl: process.env.VERCEL_URL || null,
    vercelGitCommitRef: process.env.VERCEL_GIT_COMMIT_REF || null,
    timestamp: new Date().toISOString()
  });
};
