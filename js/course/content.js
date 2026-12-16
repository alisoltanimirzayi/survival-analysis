import { concepts, estimation, workshop } from "./first-session.js";
import { cover, contents, resourceSlides, firstSection } from "./introduction.js";

export const intro = [cover, ...resourceSlides, contents];
export const units = [firstSection, concepts, estimation, workshop];
