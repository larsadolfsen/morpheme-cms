import { gatewayStorage } from '../gateway/storage.mjs';
import { githubProvider } from './githubProvider.mjs';
import { bundledPageFiles, localPageFiles } from './localPageFiles.mjs';

const TYPES = { '/blog/': 'BlogPosting' };

/** The content type a `source` address names, until the apps contract gives every content type its address. @param {string} address */
export const typeOfAddress = (address) => TYPES[address];

/** The storage gateway for the build of a site whose pages and posts are files: the GitHub provider over the site's own folder. @param {string} root */
export const buildGateway = (root) => gatewayStorage(githubProvider(localPageFiles(root)));

/** The same for a Worker, over the page files it carries. @param {Parameters<typeof bundledPageFiles>[0]} loaders */
export const bundledGateway = (loaders) => gatewayStorage(githubProvider(bundledPageFiles(loaders)));
