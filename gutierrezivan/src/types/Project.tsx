export type ProjectCategory = "research" | "open source" | "software" | "contributor";

export type Project = {
    title: string;
    shortTitle?: string; // used in the "Also" line
    blurb: string;
    featured?: boolean; // gets its own entry
    sample?: { note: string; code: string };
    liveUrl?: string;
    codeUrl?: string;
    categories?: ProjectCategory[];
    tags?: string[];
};
