"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function Home() {
    const canvasRef = useRef(null);
    const cursorRef = useRef(null);
    const loaderRef = useRef(null);

    useEffect(() => {
        // Register GSAP plugins
        gsap.registerPlugin(ScrollTrigger);

        // --- Custom Text Splitter ---
        function splitTextCustom(selector) {
            const el = document.querySelector(selector);
            if (!el) return [];
            const html = el.innerHTML;
            el.innerHTML = '';
            let isTag = false;
            let tagContent = '';
            
            const chars = [];
            for (let i = 0; i < html.length; i++) {
                let char = html[i];
                if (char === '<') { isTag = true; tagContent = char; continue; }
                if (isTag) {
                    tagContent += char;
                    if (char === '>') {
                        isTag = false;
                        const tempDiv = document.createElement('div');
                        tempDiv.innerHTML = tagContent;
                        el.appendChild(tempDiv.firstChild);
                    }
                    continue;
                }
                if (char === ' ' || char === '\n') {
                    el.appendChild(document.createTextNode(' '));
                } else {
                    const span = document.createElement('span');
                    span.innerText = char;
                    span.style.display = 'inline-block';
                    el.appendChild(span);
                    chars.push(span);
                }
            }
            return chars;
        }

        // --- Custom Cursor ---
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        
        const moveCursor = (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            if (cursorRef.current) {
                gsap.to(cursorRef.current, { x: mouseX, y: mouseY, duration: 0.1, ease: 'power2.out' });
            }
        };
        window.addEventListener('mousemove', moveCursor);

        // --- Three.js Background Scene ---
        const scene = new THREE.Scene();
        scene.fog = new THREE.Fog('#FFFDF4', 5, 20);

        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 8;

        const container = canvasRef.current;
        if (!container) return;
        
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
        scene.add(ambientLight);
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(5, 5, 5);
        scene.add(dirLight);

        // Books setup
        const books = [];
        const colors = [0xFFE135, 0xE8272A, 0x4DBFFF, 0xF5F0E8, 0x1A1008];
        const geometry = new THREE.BoxGeometry(0.5, 0.8, 0.12);
        
        for (let i = 0; i < 150; i++) {
            const material = new THREE.MeshStandardMaterial({ 
                color: colors[Math.floor(Math.random() * colors.length)],
                roughness: 0.7
            });
            const edges = new THREE.EdgesGeometry(geometry);
            const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x1A1008, linewidth: 2 }));
            const mesh = new THREE.Mesh(geometry, material);
            mesh.add(line);
            mesh.position.x = (Math.random() - 0.5) * 25;
            mesh.position.y = (Math.random() - 0.5) * 25;
            mesh.position.z = (Math.random() - 0.5) * 15 - 2;
            mesh.rotation.x = Math.random() * Math.PI;
            mesh.rotation.y = Math.random() * Math.PI;
            mesh.userData = {
                rx: (Math.random() - 0.5) * 0.02,
                ry: (Math.random() - 0.5) * 0.02,
                oz: mesh.position.z
            };
            scene.add(mesh);
            books.push(mesh);
        }

        // Animation Loop
        let animationFrameId;
        const animate3D = () => {
            animationFrameId = requestAnimationFrame(animate3D);
            books.forEach(book => {
                book.rotation.x += book.userData.rx;
                book.rotation.y += book.userData.ry;
            });
            const targetCamX = (mouseX / window.innerWidth - 0.5) * 4;
            const targetCamY = -(mouseY / window.innerHeight - 0.5) * 4;
            camera.position.x += (targetCamX - camera.position.x) * 0.05;
            camera.position.y += (targetCamY - camera.position.y) * 0.05;
            camera.lookAt(scene.position);
            renderer.render(scene, camera);
        };
        animate3D();

        // Resize handler
        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        };
        window.addEventListener('resize', handleResize);

        // GSAP Initialization
        const chars = splitTextCustom('.hero-title');
        const tl = gsap.timeline();

        tl.to('.door-left', { xPercent: -100, duration: 1.2, ease: 'power4.inOut', delay: 0.2 })
          .to('.door-right', { xPercent: 100, duration: 1.2, ease: 'power4.inOut' }, "<")
          .from(chars, { 
              y: -100, 
              opacity: 0, 
              rotation: () => (Math.random()-0.5)*40,
              stagger: 0.05, 
              duration: 1, 
              ease: 'elastic.out(1, 0.4)' 
          }, "-=0.5")
          .from('.speech-bubble', { scale: 0, rotation: 10, duration: 0.6, ease: 'back.out(1.7)' }, "-=0.6")
          .from('.btn-action', { y: 50, opacity: 0, duration: 0.5, ease: 'back.out(1.5)'}, "-=0.4");

        ScrollTrigger.create({
            trigger: "#hero",
            start: "top top",
            end: "bottom top",
            scrub: 1,
            onUpdate: (self) => {
                const progress = self.progress;
                books.forEach((book) => {
                    book.position.z = book.userData.oz + (progress * 15);
                });
                scene.fog.near = 5 - (progress * 4);
                scene.fog.far = 20 - (progress * 15);
            }
        });

        // 3D Card Tilt logic
        const cards = document.querySelectorAll('.book-card');
        cards.forEach(card => {
            const handleCardMove = (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = ((y - centerY) / centerY) * -15;
                const rotateY = ((x - centerX) / centerX) * 15;
                gsap.to(card, {
                    rotationX: rotateX,
                    rotationY: rotateY,
                    duration: 0.1,
                    ease: 'none',
                    transformPerspective: 1000
                });
            };
            const handleCardLeave = () => {
                gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.5, ease: 'power2.out' });
            };
            card.addEventListener('mousemove', handleCardMove);
            card.addEventListener('mouseleave', handleCardLeave);
        });

        gsap.from('.book-card', {
            scrollTrigger: {
                trigger: '#featured',
                start: 'top 70%'
            },
            y: 100,
            rotation: () => (Math.random()-0.5)*20,
            opacity: 0,
            duration: 0.8,
            stagger: 0.2,
            ease: 'back.out(1.5)'
        });

        // Cleanup
        return () => {
            window.removeEventListener('mousemove', moveCursor);
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationFrameId);
            if (renderer.domElement && container) {
                container.removeChild(renderer.domElement);
            }
            renderer.dispose();
            geometry.dispose();
            ScrollTrigger.getAll().forEach(st => st.kill());
            books.forEach(book => {
                book.geometry.dispose();
                book.material.dispose();
            });
        };
    }, []);

    const handleFormSubmit = (e) => {
        e.preventDefault();
        const wham = document.getElementById('wham-explosion');
        const t2 = gsap.timeline();
        t2.set(wham, { scale: 0, opacity: 1, rotation: -20 })
          .to(wham, { scale: 1.2, rotation: 5, duration: 0.5, ease: 'elastic.out(1, 0.3)' })
          .to(wham, { scale: 1, duration: 0.2 })
          .to(wham, { scale: 2, opacity: 0, duration: 0.4, ease: 'power2.in', delay: 1 });
        e.target.reset();
    };

    return (
        <div className="min-h-screen bg-[var(--bg-cream)]">
            {/* Loading Doors */}
            <div id="loader" ref={loaderRef}>
                <div className="door door-left"></div>
                <div className="door door-right"></div>
            </div>

            {/* Custom Cursor */}
            <div id="cursor" ref={cursorRef} className="hidden pointer-events-none md:flex"></div>

            {/* Halftone Overlay */}
            <div className="halftone-overlay"></div>

            {/* 3D Background Canvas */}
            <div id="canvas-container" ref={canvasRef}></div>

            {/* MAIN CONTENT */}
            <main>
                <section id="hero">
                    <h1 className="hero-title bangers">PANEL<br />PRESS</h1>
                    <div className="speech-bubble marker bold">The world&apos;s most dramatic bookstore.</div>
                    <a href="#featured" className="btn-action bangers">SHOP NOW!</a>
                    <div className="scroll-indicator marker">KEEP READING &darr;</div>
                </section>

                <section id="featured">
                    <div className="torn-banner">
                        <h2 className="bangers">THIS WEEK&apos;S LINEUP!</h2>
                    </div>
                    <div className="book-grid">
                        <div className="book-card">
                            <div className="book-cover"></div>
                            <div className="price-badge">$15</div>
                            <div className="action-word">POW!</div>
                            <h3 className="bangers">Galactic Void</h3>
                            <p className="marker">Sci-Fi Epic</p>
                        </div>
                        <div className="book-card">
                            <div className="book-cover"></div>
                            <div className="price-badge">$12</div>
                            <div className="action-word">ZAP!</div>
                            <h3 className="bangers">Neon Shadows</h3>
                            <p className="marker">Cyber Noir</p>
                        </div>
                        <div className="book-card">
                            <div className="book-cover"></div>
                            <div className="price-badge">$18</div>
                            <div className="action-word">BAM!</div>
                            <h3 className="bangers">Midnight Howl</h3>
                            <p className="marker">Horror</p>
                        </div>
                        <div className="book-card">
                            <div className="book-cover"></div>
                            <div className="price-badge">$14</div>
                            <div className="action-word">CRASH!</div>
                            <h3 className="bangers">Iron Heart</h3>
                            <p className="marker">Action Hero</p>
                        </div>
                    </div>
                </section>

                <section id="categories">
                    <div className="category">
                        <div className="cat-bg"></div>
                        <h2 className="cat-title bangers">SCI-FI</h2>
                        <div className="cat-action">ZOOOM!</div>
                    </div>
                    <div className="category">
                        <div className="cat-bg"></div>
                        <h2 className="cat-title bangers">FANTASY</h2>
                        <div className="cat-action">SWISH!</div>
                    </div>
                    <div className="category">
                        <div className="cat-bg"></div>
                        <h2 className="cat-title bangers">MYSTERY</h2>
                        <div className="cat-action">GASP!</div>
                    </div>
                    <div className="category">
                        <div className="cat-bg"></div>
                        <h2 className="cat-title bangers">ROMANCE</h2>
                        <div className="cat-action">THROB!</div>
                    </div>
                </section>

                <div className="marquee-container">
                    <div className="marquee-content">
                        ⚡ BESTSELLERS · 📚 FREE SHIPPING OVER $50 · 💥 NEW ARRIVALS · 🎉 MEMBER DEALS · ⚡ BESTSELLERS · 📚 FREE SHIPPING OVER $50 · 💥 NEW ARRIVALS · 🎉 MEMBER DEALS · 
                    </div>
                </div>

                <section id="about">
                    <div className="about-left">
                        <div className="abstract-portrait">
                            <div className="shape shape-head"></div>
                            <div className="shape shape-glasses"></div>
                            <div className="shape shape-book"></div>
                        </div>
                    </div>
                    <div className="about-right">
                        <div className="caption-box">
                            <h2 className="bangers">THE ORIGIN STORY</h2>
                            <p>It was a dark and stormy night when PANEL PRESS was born. Bitten by a radioactive library card, our founders gained the proportional speed and strength of a dedicated reader.</p>
                            <p>Now, we scour the multiverse to bring you the boldest, most action-packed graphic novels and prose known to humanity.</p>
                        </div>
                    </div>
                </section>

                <section id="testimonials">
                    <div className="torn-banner" style={{ transform: 'rotate(2deg)' }}>
                        <h2 className="bangers">WHAT THE READERS SAY!</h2>
                    </div>
                    <div className="test-grid">
                        <div className="test-bubble">
                            <p>&quot;I literally couldn&apos;t put the book down. Mostly because my hands were covered in superglue, but still!&quot;</p>
                            <div className="avatar">JD</div>
                        </div>
                        <div className="test-bubble cloud">
                            <p>&quot;Panel Press delivers faster than a speeding bullet. The packaging is pure art.&quot;</p>
                            <div className="avatar">SK</div>
                        </div>
                        <div className="test-bubble" style={{ transform: 'rotate(-3deg)' }}>
                            <p>&quot;My brain exploded. 10/10 would read again.&quot;</p>
                            <div className="avatar">MJ</div>
                        </div>
                    </div>
                </section>

                <section id="newsletter">
                    <div className="news-box">
                        <h2 className="bangers">JOIN THE SQUAD!</h2>
                        <p className="marker">Get secret drops, variant covers, and 15% off your first mission!</p>
                        <form id="enlist-form" className="form-group" onSubmit={handleFormSubmit}>
                            <input type="email" placeholder="ENTER YOUR EMAIL..." className="comic-input" required />
                            <button type="submit" className="comic-submit">ENLIST!</button>
                        </form>
                    </div>
                </section>
            </main>

            <div id="wham-explosion" className="bangers">WHAM!<br />YOU&apos;RE IN!</div>

            <footer style={{ position: 'relative', zIndex: 10 }}>
                <div className="the-end bangers">THE END.</div>
                <div className="footer-links">
                    <a href="#">HQ / HOME</a>
                    <a href="#">MANIFESTO</a>
                    <a href="#">CONTACT AGENT</a>
                    <a href="#">TOP SECRET (TERMS)</a>
                </div>
                <p className="marker" style={{ color: '#666' }}>&copy; 2026 PANEL PRESS. ALL RIGHTS RESERVED.</p>
            </footer>
        </div>
    );
}
