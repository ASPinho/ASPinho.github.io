import React from "react";
import {Link} from "react-router";
import {getApps, getProfile} from "../scripts/portfolio";
import "../styles/portfolio.css";

function Portfolio() {
    const profile = getProfile();
    const apps = getApps();

    return (
        <div className="portfolio">
            <header className="portfolio-hero retro-console">
                <h1>{profile.name}</h1>
                <h2>{profile.role}</h2>
                <div className="hero-intro">
                    {profile.intro.map((line, i) => <p key={i}>{line}</p>)}
                </div>
                <nav className="hero-links" aria-label="Profile links">
                    {profile.links.map((link) => (
                        <a key={link.label} href={link.url} className="app-button app-button--secondary"
                           target="_blank" rel="noopener noreferrer">
                            {link.label}
                        </a>
                    ))}
                </nav>
            </header>

            <section className="portfolio-apps" aria-labelledby="apps-title">
                <h2 id="apps-title">Apps</h2>
                <ul className="app-list">
                    {apps.map((app) => (
                        <li key={app.title}>
                            <Link to={app.url} className="app-link retro-console">
                                <span className="app-link__title">{app.title}</span>
                                <span className="app-link__description">{app.description}</span>
                                <span className="app-link__cta" aria-hidden="true">Open &gt;</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            <footer className="portfolio-footer">
                <span>© {new Date().getFullYear()} {profile.name}</span>
                <span>
                    Built with{" "}
                    <a href="https://claude.com/claude-code" target="_blank" rel="noopener noreferrer">Claude Code</a>
                    {" "}and passion.
                </span>
            </footer>
        </div>
    );
}

export default Portfolio;
