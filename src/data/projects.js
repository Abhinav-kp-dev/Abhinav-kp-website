// Single source of truth for ALL projects. Add a project once, here, and toggle
// where it appears with the per-view flags. No other file needs editing.
//
//   media.type:
//     'embed' -> YouTube/iframe (src is an embed URL)        [Experience page]
//     'image' -> static image   (src is an imported asset)   [Experience page]
//     'video' -> local <video> with click-to-play/pause      [Projects page card]
//     'audio' -> one or more audio players (heading + clips)  [Projects page card]
//
//   per-view flags:
//     showOnExperience -> appears in the Experience page project list
//     showOnProjects   -> appears as a media card on the Projects page
//     featured         -> appears in the home-page post-footer highlights

export const projects = [];

// Order-preserving selectors for each view.
export const experienceProjects = projects.filter((p) => p.showOnExperience);
export const cardProjects = projects.filter((p) => p.showOnProjects);
export const featuredProjects = projects.filter((p) => p.featured);
