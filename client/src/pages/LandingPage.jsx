import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import heroImage from "../assets/hero.png";

function LandingPage() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;

        if (!canvas) {
            return undefined;
        }

        const container = canvas.parentElement;

        if (!container) {
            return undefined;
        }

        const ctx = canvas.getContext("2d");

        if (!ctx) {
            return undefined;
        }

        let animationFrame = 0;
        let width = 0;
        let height = 0;
        let particles = [];
        let mouse = {
            x: null,
            y: null
        };

        const prefersReducedMotion =
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

        const getCount = () => {
            const area =
                width * height;

            return Math.max(
                45,
                Math.min(
                    105,
                    Math.floor(area / 14500)
                )
            );
        };

        const createParticle = () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx:
                (Math.random() - 0.5) *
                0.32,
            vy:
                (Math.random() - 0.5) *
                0.32,
            radius:
                Math.random() * 1.4 +
                0.7
        });

        const resize = () => {
            const rect =
                container.getBoundingClientRect();

            const dpr =
                Math.min(
                    window.devicePixelRatio || 1,
                    2
                );

            width = rect.width;
            height = rect.height;

            canvas.width =
                Math.floor(width * dpr);

            canvas.height =
                Math.floor(height * dpr);

            canvas.style.width =
                `${width}px`;

            canvas.style.height =
                `${height}px`;

            ctx.setTransform(
                dpr,
                0,
                0,
                dpr,
                0,
                0
            );

            particles = Array.from(
                {
                    length: getCount()
                },
                createParticle
            );
        };

        const drawParticle = particle => {
            ctx.beginPath();

            ctx.fillStyle =
                "rgba(255,255,255,0.82)";

            ctx.globalAlpha = 0.72;

            ctx.arc(
                particle.x,
                particle.y,
                particle.radius,
                0,
                Math.PI * 2
            );

            ctx.fill();
        };

        const draw = () => {
            ctx.clearRect(
                0,
                0,
                width,
                height
            );

            for (let i = 0; i < particles.length; i += 1) {
                const particle =
                    particles[i];

                if (!prefersReducedMotion) {
                    particle.x +=
                        particle.vx;

                    particle.y +=
                        particle.vy;

                    if (
                        particle.x < -20 ||
                        particle.x > width + 20
                    ) {
                        particle.vx *= -1;
                    }

                    if (
                        particle.y < -20 ||
                        particle.y > height + 20
                    ) {
                        particle.vy *= -1;
                    }
                }

                if (
                    mouse.x !== null &&
                    mouse.y !== null &&
                    !prefersReducedMotion
                ) {
                    const dx =
                        mouse.x -
                        particle.x;

                    const dy =
                        mouse.y -
                        particle.y;

                    const distance =
                        Math.sqrt(
                            dx * dx +
                            dy * dy
                        );

                    if (
                        distance > 0 &&
                        distance < 150
                    ) {
                        const force =
                            (150 - distance) /
                            150;

                        particle.vx -=
                            (dx / distance) *
                            force *
                            0.005;

                        particle.vy -=
                            (dy / distance) *
                            force *
                            0.005;
                    }
                }

                drawParticle(particle);

                for (
                    let j = i + 1;
                    j < particles.length;
                    j += 1
                ) {
                    const other =
                        particles[j];

                    const dx =
                        particle.x -
                        other.x;

                    const dy =
                        particle.y -
                        other.y;

                    const distance =
                        Math.sqrt(
                            dx * dx +
                            dy * dy
                        );

                    if (distance < 125) {
                        ctx.beginPath();

                        ctx.strokeStyle =
                            "rgba(255,255,255,0.35)";

                        ctx.globalAlpha =
                            (125 - distance) /
                            125 *
                            0.55;

                        ctx.lineWidth =
                            0.65;

                        ctx.moveTo(
                            particle.x,
                            particle.y
                        );

                        ctx.lineTo(
                            other.x,
                            other.y
                        );

                        ctx.stroke();
                    }
                }
            }

            ctx.globalAlpha = 1;

            if (!prefersReducedMotion) {
                animationFrame =
                    requestAnimationFrame(draw);
            }
        };

        const handleMouseMove = event => {
            const rect =
                canvas.getBoundingClientRect();

            mouse.x =
                event.clientX -
                rect.left;

            mouse.y =
                event.clientY -
                rect.top;
        };

        const handleMouseLeave = () => {
            mouse.x = null;
            mouse.y = null;
        };

        resize();
        draw();

        window.addEventListener(
            "resize",
            resize
        );

        canvas.addEventListener(
            "mousemove",
            handleMouseMove
        );

        canvas.addEventListener(
            "mouseleave",
            handleMouseLeave
        );

        return () => {
            cancelAnimationFrame(
                animationFrame
            );

            window.removeEventListener(
                "resize",
                resize
            );

            canvas.removeEventListener(
                "mousemove",
                handleMouseMove
            );

            canvas.removeEventListener(
                "mouseleave",
                handleMouseLeave
            );
        };
    }, []);

    return (
        <div className="landing-page">

            {/* ==================================================
                NAVIGATION
            ================================================== */}

            <header className="landing-navbar">

                <Link
                    to="/"
                    className="landing-logo"
                >
                    Oppora
                </Link>

                <nav className="landing-nav-links">

                    <a href="#home">
                        Home
                    </a>

                    <a href="#about">
                        About
                    </a>

                    <a href="#features">
                        Features
                    </a>

                    <a href="#opportunities">
                        Opportunities
                    </a>

                    <a href="#journey">
                        How It Works
                    </a>

                    <a href="#why-us">
                        Why Oppora
                    </a>

                    <a href="#contact">
                        Contact
                    </a>

                </nav>

                <div className="landing-nav-actions">

                    <Link
                        to="/login"
                        className="landing-login"
                    >
                        Sign In
                    </Link>

                    <Link
                        to="/register"
                        className="landing-register"
                    >
                        Get Started
                    </Link>

                </div>

            </header>


            <main>

                {/* ==================================================
                    HERO — SNIPP-STYLE
                ================================================== */}

                <section
                    id="home"
                    className="landing-hero"
                >

                    <canvas
                        ref={canvasRef}
                        className="landing-particle-canvas"
                        aria-hidden="true"
                    />

                    <div className="landing-hero-content">

                        <div className="landing-badge">
                            Student Opportunity Platform
                        </div>

                        <h1>
                            Discover your next
                            <span>
                                opportunity
                            </span>
                        </h1>

                        <p>
                            Oppora connects students with
                            internships, hackathons and
                            career-building opportunities —
                            then helps you prepare, apply
                            and track your progress.
                        </p>

                        <div className="landing-hero-actions">

                            <Link
                                to="/register"
                                className="landing-primary-button"
                            >
                                Get Started
                            </Link>

                            <a
                                href="#about"
                                className="landing-secondary-button"
                            >
                                Learn More
                            </a>

                        </div>

                    </div>

                </section>


                {/* ==================================================
                    ABOUT
                ================================================== */}

                <section
                    id="about"
                    className="landing-section landing-about"
                >

                    <div className="about-grid">

                        <div className="about-image-wrap">

                            <img
                                src={heroImage}
                                alt="Students discovering opportunities"
                                className="about-image"
                            />

                            <div className="about-floating-card">
                                <span>
                                    YOUR NEXT STEP
                                </span>

                                <strong>
                                    Discover → Prepare
                                </strong>
                            </div>

                        </div>

                        <div className="about-content">

                            <span className="section-kicker">
                                ABOUT OPPORA
                            </span>

                            <h2>
                                Opportunities are everywhere.
                                Knowing the right one is the
                                challenge.
                            </h2>

                            <p>
                                Students often search across
                                multiple platforms for
                                internships, hackathons and
                                competitions, while preparation
                                happens somewhere else.
                            </p>

                            <p>
                                Oppora brings discovery,
                                personalized matching,
                                preparation and application
                                tracking together in one place.
                            </p>

                            <Link
                                to="/register"
                                className="text-link"
                            >
                                Start your journey →
                            </Link>

                        </div>

                    </div>

                </section>


                {/* ==================================================
                    FEATURES
                ================================================== */}

                <section
                    id="features"
                    className="landing-section landing-features"
                >

                    <div className="landing-section-heading">

                        <span className="section-kicker">
                            WHAT OPPORA OFFERS
                        </span>

                        <h2>
                            Everything you need to move
                            from opportunity to outcome.
                        </h2>

                        <p>
                            One platform designed around the
                            complete student journey.
                        </p>

                    </div>

                    <div className="feature-grid">

                        <article className="feature-card">

                            <div className="feature-number">
                                01
                            </div>

                            <div className="feature-icon blue">
                                🔎
                            </div>

                            <h3>
                                Discover Opportunities
                            </h3>

                            <p>
                                Explore internships,
                                hackathons, competitions,
                                research programs and more.
                            </p>

                        </article>


                        <article className="feature-card">

                            <div className="feature-number">
                                02
                            </div>

                            <div className="feature-icon purple">
                                ✨
                            </div>

                            <h3>
                                Smart Recommendations
                            </h3>

                            <p>
                                Find opportunities that match
                                your skills, interests and
                                preferences.
                            </p>

                        </article>


                        <article className="feature-card">

                            <div className="feature-number">
                                03
                            </div>

                            <div className="feature-icon green">
                                📚
                            </div>

                            <h3>
                                Skill Gap Analysis
                            </h3>

                            <p>
                                Understand what you already know
                                and which skills you need to build.
                            </p>

                        </article>


                        <article className="feature-card">

                            <div className="feature-number">
                                04
                            </div>

                            <div className="feature-icon orange">
                                📝
                            </div>

                            <h3>
                                Mock Tests
                            </h3>

                            <p>
                                Test your knowledge and identify
                                areas that need more preparation.
                            </p>

                        </article>


                        <article className="feature-card">

                            <div className="feature-number">
                                05
                            </div>

                            <div className="feature-icon pink">
                                🎯
                            </div>

                            <h3>
                                Interview Preparation
                            </h3>

                            <p>
                                Practice technical and HR
                                questions before the real interview.
                            </p>

                        </article>


                        <article className="feature-card">

                            <div className="feature-number">
                                06
                            </div>

                            <div className="feature-icon teal">
                                📊
                            </div>

                            <h3>
                                Track Your Progress
                            </h3>

                            <p>
                                Keep your applications,
                                preparation and results organized.
                            </p>

                        </article>

                    </div>

                </section>


                {/* ==================================================
                    OPPORTUNITY TYPES
                ================================================== */}

                <section
                    id="opportunities"
                    className="landing-section opportunity-showcase"
                >

                    <div className="landing-section-heading">

                        <span className="section-kicker">
                            FIND YOUR NEXT CHALLENGE
                        </span>

                        <h2>
                            From your first application
                            to your biggest win.
                        </h2>

                        <p>
                            Whether you're looking for an
                            internship or building something
                            at a hackathon, Oppora helps you
                            take the next step.
                        </p>

                    </div>

                    <div className="opportunity-showcase-grid">

                        <article className="opportunity-showcase-card internship">

                            <div className="showcase-icon">
                                💼
                            </div>

                            <div>

                                <span>
                                    INTERNSHIPS
                                </span>

                                <h3>
                                    Build experience.
                                    Start your career.
                                </h3>

                                <p>
                                    Discover roles that match
                                    your skills, understand
                                    eligibility and prepare
                                    for the selection process.
                                </p>

                                <div className="showcase-points">

                                    <span>
                                        ✓ Skill matching
                                    </span>

                                    <span>
                                        ✓ Eligibility tracking
                                    </span>

                                    <span>
                                        ✓ Interview preparation
                                    </span>

                                </div>

                            </div>

                        </article>


                        <article className="opportunity-showcase-card hackathon">

                            <div className="showcase-icon">
                                🚀
                            </div>

                            <div>

                                <span>
                                    HACKATHONS
                                </span>

                                <h3>
                                    Build ideas.
                                    Compete. Stand out.
                                </h3>

                                <p>
                                    Find exciting hackathons,
                                    prepare with your team and
                                    track your competition
                                    journey.
                                </p>

                                <div className="showcase-points">

                                    <span>
                                        ✓ Discover competitions
                                    </span>

                                    <span>
                                        ✓ Team building
                                    </span>

                                    <span>
                                        ✓ Preparation support
                                    </span>

                                </div>

                            </div>

                        </article>

                    </div>

                </section>


                {/* ==================================================
                    HOW IT WORKS
                ================================================== */}

                <section
                    id="journey"
                    className="landing-section landing-how"
                >

                    <div className="landing-section-heading">

                        <span className="section-kicker">
                            HOW IT WORKS
                        </span>

                        <h2>
                            Your journey, all in one place.
                        </h2>

                        <p>
                            From creating your profile to
                            reaching your goal, Oppora keeps
                            every step connected.
                        </p>

                    </div>

                    <div className="journey-list">

                        <div className="journey-item">

                            <div className="journey-number">
                                01
                            </div>

                            <div className="journey-content">

                                <h3>
                                    Create your profile
                                </h3>

                                <p>
                                    Tell Oppora about your
                                    education, skills,
                                    interests and goals.
                                </p>

                            </div>

                        </div>


                        <div className="journey-item">

                            <div className="journey-number">
                                02
                            </div>

                            <div className="journey-content">

                                <h3>
                                    Discover opportunities
                                </h3>

                                <p>
                                    Browse and discover
                                    internships, hackathons
                                    and other opportunities.
                                </p>

                            </div>

                        </div>


                        <div className="journey-item">

                            <div className="journey-number">
                                03
                            </div>

                            <div className="journey-content">

                                <h3>
                                    Get personalized matches
                                </h3>

                                <p>
                                    Oppora highlights
                                    opportunities that
                                    fit your profile.
                                </p>

                            </div>

                        </div>


                        <div className="journey-item">

                            <div className="journey-number">
                                04
                            </div>

                            <div className="journey-content">

                                <h3>
                                    Prepare and apply
                                </h3>

                                <p>
                                    Build missing skills,
                                    practice tests and
                                    prepare for interviews.
                                </p>

                            </div>

                        </div>


                        <div className="journey-item">

                            <div className="journey-number">
                                05
                            </div>

                            <div className="journey-content">

                                <h3>
                                    Track your progress
                                </h3>

                                <p>
                                    Follow your applications,
                                    interviews and final outcomes.
                                </p>

                            </div>

                        </div>

                    </div>

                </section>


                {/* ==================================================
                    WHY OPPORA
                ================================================== */}

                <section
                    id="why-us"
                    className="landing-section why-opppora-section"
                >

                    <div className="why-grid">

                        <div className="why-content">

                            <span className="section-kicker">
                                WHY OPPORA
                            </span>

                            <h2>
                                Don't just find an
                                opportunity.
                                Know what to do next.
                            </h2>

                            <p>
                                Oppora turns opportunity
                                discovery into an actionable
                                journey.
                            </p>

                            <div className="why-list">

                                <div>

                                    <span className="check-icon">
                                        ✓
                                    </span>

                                    <div>

                                        <strong>
                                            Personalized
                                        </strong>

                                        <p>
                                            Recommendations
                                            based on your profile.
                                        </p>

                                    </div>

                                </div>


                                <div>

                                    <span className="check-icon">
                                        ✓
                                    </span>

                                    <div>

                                        <strong>
                                            Actionable
                                        </strong>

                                        <p>
                                            Skill gaps and
                                            preparation tell
                                            you what to work on.
                                        </p>

                                    </div>

                                </div>


                                <div>

                                    <span className="check-icon">
                                        ✓
                                    </span>

                                    <div>

                                        <strong>
                                            Trackable
                                        </strong>

                                        <p>
                                            See your progress
                                            from discovery
                                            through selection.
                                        </p>

                                    </div>

                                </div>

                            </div>

                        </div>


                        <div className="why-stat-stack">

                            <div className="why-stat-card">

                                <span>
                                    OPPORTUNITY MATCH
                                </span>

                                <strong>
                                    94%
                                </strong>

                                <p>
                                    Based on your skills,
                                    interests and preferences.
                                </p>

                            </div>


                            <div className="why-stat-row">

                                <div className="why-stat-card mini">

                                    <span>
                                        SKILLS
                                    </span>

                                    <strong>
                                        8 / 10
                                    </strong>

                                </div>

                                <div className="why-stat-card mini">

                                    <span>
                                        READINESS
                                    </span>

                                    <strong>
                                        84%
                                    </strong>

                                </div>

                            </div>

                        </div>

                    </div>

                </section>


                {/* ==================================================
                    TESTIMONIAL STYLE SECTION
                ================================================== */}

                <section className="landing-section landing-testimonials">

                    <div className="landing-section-heading">

                        <span className="section-kicker">
                            BUILT FOR STUDENTS
                        </span>

                        <h2>
                            A smarter way to approach
                            opportunities.
                        </h2>

                        <p>
                            One platform for discovery,
                            preparation and progress.
                        </p>

                    </div>

                    <div className="testimonial-grid">

                        <article className="testimonial-card">

                            <div className="quote-mark">
                                “
                            </div>

                            <p>
                                I don't want another place
                                to just search for internships.
                                I need to know which ones
                                actually fit me and how to
                                prepare for them.
                            </p>

                            <strong>
                                — Oppora Student
                            </strong>

                        </article>


                        <article className="testimonial-card">

                            <div className="quote-mark">
                                “
                            </div>

                            <p>
                                Having opportunities,
                                skill gaps and preparation
                                in the same platform makes
                                the process much easier.
                            </p>

                            <strong>
                                — Oppora Student
                            </strong>

                        </article>


                        <article className="testimonial-card">

                            <div className="quote-mark">
                                “
                            </div>

                            <p>
                                I can see where I am,
                                what I need to improve
                                and what opportunity
                                I should target next.
                            </p>

                            <strong>
                                — Oppora Student
                            </strong>

                        </article>

                    </div>

                </section>


                {/* ==================================================
                    CTA
                ================================================== */}

                <section
                    id="contact"
                    className="landing-cta"
                >

                    <div>

                        <span>
                            START YOUR JOURNEY
                        </span>

                        <h2>
                            Your next opportunity
                            starts with one profile.
                        </h2>

                        <p>
                            Create your free Oppora account
                            and start discovering what's next.
                        </p>

                        <Link
                            to="/register"
                            className="landing-cta-button"
                        >
                            Get Started
                        </Link>

                    </div>

                </section>

            </main>


            {/* ==================================================
                FOOTER
            ================================================== */}

            <footer className="landing-footer">

                <div className="footer-brand">

                    <Link
                        to="/"
                        className="landing-logo"
                    >
                        Oppora
                    </Link>

                    <p>
                        Discover. Prepare. Succeed.
                    </p>

                </div>

                <div className="footer-links">

                    <div>

                        <strong>
                            Explore
                        </strong>

                        <a href="#features">
                            Features
                        </a>

                        <a href="#opportunities">
                            Opportunities
                        </a>

                        <a href="#journey">
                            How It Works
                        </a>

                    </div>


                    <div>

                        <strong>
                            Account
                        </strong>

                        <Link to="/login">
                            Sign In
                        </Link>

                        <Link to="/register">
                            Register
                        </Link>

                    </div>

                </div>

                <div className="footer-bottom">

                    <span>
                        © 2026 Oppora
                    </span>

                    <span>
                        Built for students.
                    </span>

                </div>

            </footer>

        </div>
    );
}

export default LandingPage;
