import type { MarkdownInstance } from 'astro';
import index from '../data/estado-arte-search.json';
type Meta = {title:string;slug:string};
const modules = import.meta.glob<MarkdownInstance<Meta>>('../content/estado-arte-capitulos/*.md',{eager:true});
export const chapters=index;
export const chapterBySlug=(slug:string)=>Object.values(modules).find(m=>m.frontmatter.slug===slug);
