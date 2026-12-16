import React from "react";
import {Link} from "react-router-dom";
import {getProfile, getProjects, Project} from "../scripts/portfolio";
import "../styles/portfolio.css";

const isInternal = (url: string) => url.startsWith("/") && !url.endsWith(".pdf");

function SmartLink(props: { url: string; className?: string; children: React.ReactNode }) {
    if (isInternal(props.url)) {
        return <Link to={props.url} className={props.className}>{props.children}</Link>;
    }
    return (
        <a href={props.url} className={props.className} target="_blank" rel="noopener noreferrer">
            {props.children}
        </a>
    );
}

function ProjectCard({project}: { project: Project }) {
    return (
        <article className={"project-card" + (project.placeholder ? " is-placeholder" : "")}>
            <div className="project-shot">
                {project.screenshot
                    ? <img src={project.screenshot} alt={`Screenshot of ${project.title}`} loading="lazy"/>
                    : <span>Screenshot coming soon</span>}
            </div>
            <div className="project-body">
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <ul className="project-stack" aria-label="Stack">
                    {project.stack.map((tech) => <li key={tech}>{tech}</li>)}
                </ul>
                <div className="project-links">
                    {project.liveUrl && <SmartLink url={project.liveUrl} className="button">Live</SmartLink>}
                    {project.repoUrl && <SmartLink url={project.repoUrl} className="button secondary">Code</SmartLink>}
                </div>
            </div>
        </article>
    );
}

function Portfolio() {
    const profile = getProfile();
    const projects = getProjects();

    return (
        <div className="portfolio">
            <header className="portfolio-hero retro-console">
                <p className="hero-prompt">&gt; whoami</p>
                <h1 className={profile.placeholder.name ? "is-placeholder" : ""}>{profile.name}</h1>
                <h2 className={profile.placeholder.role ? "is-placeholder" : ""}>{profile.role}</h2>
                <div className={"hero-bio" + (profile.placeholder.bio ? " is-placeholder" : "")}>
                    {profile.bio.map((line, i) => <p key={i}>{line}</p>)}
                </div>
                <nav className="hero-links" aria-label="Profile links">
                    {profile.links.map((link) => (
                        <SmartLink key={link.label} url={link.url}
                                   className={"button" + (link.placeholder ? " is-placeholder" : "")}>
                            {link.label}
                        </SmartLink>
                    ))}
                </nav>
            </header>

            <section className="portfolio-projects" aria-labelledby="projects-title">
                <h2 id="projects-title">&gt; ls projects/</h2>
                <div className="project-grid">
                    {projects.map((project) => <ProjectCard key={project.title} project={project}/>)}
                </div>
            </section>

            <footer className="portfolio-footer">
                <span>© {new Date().getFullYear()} {profile.name}</span>
                <span>Built with React and TypeScript</span>
            </footer>
        </div>
    );
}

export default Portfolio;
