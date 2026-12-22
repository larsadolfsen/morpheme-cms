import data from 'virtual:video-data';

const stills = new Set(data.stills);

export const readPlayIcon = () => data.play;

export const hasStill = (name) => stills.has(name);

export const readVideoData = () => data;
