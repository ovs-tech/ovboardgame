import pkg from './package.json' with { type: 'json' };

/** @type {import('next').NextConfig} */
// GitHub Pages phục vụ web dưới /<tên repo>; workflow truyền BASE_PATH, chạy local thì để trống.
const basePath = process.env.BASE_PATH ?? '';

export default {
  output: 'export',
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_VERSION: pkg.version },
};
