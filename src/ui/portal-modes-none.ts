/**
 * What `./ui/PortalModes` resolves to in every build but the portal's
 * (`notOnTheSite` in vite.config.ts). The bundler follows a dynamic import
 * before it drops the branch it stands in, so without this the site's build
 * would carry the portal screen's pictures as files nothing asks for.
 */
export {};
